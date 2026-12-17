using Berryfy.Domain.Repositories.PaymentInterfaces;
using Berryfy.Infrastructure.Data;
using Microsoft.Extensions.Configuration;
using Npgsql;

namespace Berryfy.Infrastructure.Repositories.PaymentConcretes
{
    public class StripeWebhookEventRepository : IStripeWebhookEventRepository, IPaymentLockRepository
    {
        private const long OrderPaymentLockNamespace = 0x53545250L << 32; // "STRP"
        private readonly string _connectionString;

        public StripeWebhookEventRepository(IConfiguration config)
        {
            _connectionString = PostgresConnectionStrings.Resolve(config);
        }

        public async Task<bool> TryBeginProcessingAsync(
            string eventId,
            string eventType,
            string? providerObjectId,
            CancellationToken cancellationToken = default)
        {
            const string sql = @"
                INSERT INTO stripe_webhook_events (event_id, event_type, provider_object_id, status, created_at, updated_at)
                VALUES (@EventId, @EventType, @ProviderObjectId, 'processing', NOW(), NOW())
                ON CONFLICT (event_id) DO UPDATE
                SET status = 'processing',
                    error_message = NULL,
                    updated_at = NOW()
                WHERE stripe_webhook_events.status = 'failed'
                RETURNING event_id;";

            await using var connection = new NpgsqlConnection(_connectionString);
            await connection.OpenAsync(cancellationToken);
            await using var command = new NpgsqlCommand(sql, connection);
            command.Parameters.AddWithValue("@EventId", eventId);
            command.Parameters.AddWithValue("@EventType", eventType);
            command.Parameters.AddWithValue("@ProviderObjectId", (object?)providerObjectId ?? DBNull.Value);

            var claimed = await command.ExecuteScalarAsync(cancellationToken);
            return claimed != null && claimed != DBNull.Value;
        }

        public async Task MarkProcessedAsync(string eventId, CancellationToken cancellationToken = default)
        {
            const string sql = @"
                UPDATE stripe_webhook_events
                SET status = 'processed',
                    error_message = NULL,
                    processed_at = NOW(),
                    updated_at = NOW()
                WHERE event_id = @EventId;";

            await using var connection = new NpgsqlConnection(_connectionString);
            await connection.OpenAsync(cancellationToken);
            await using var command = new NpgsqlCommand(sql, connection);
            command.Parameters.AddWithValue("@EventId", eventId);

            await command.ExecuteNonQueryAsync(cancellationToken);
        }

        public async Task MarkFailedAsync(string eventId, string errorMessage, CancellationToken cancellationToken = default)
        {
            const string sql = @"
                UPDATE stripe_webhook_events
                SET status = 'failed',
                    error_message = @ErrorMessage,
                    updated_at = NOW()
                WHERE event_id = @EventId;";

            await using var connection = new NpgsqlConnection(_connectionString);
            await connection.OpenAsync(cancellationToken);
            await using var command = new NpgsqlCommand(sql, connection);
            command.Parameters.AddWithValue("@EventId", eventId);
            command.Parameters.AddWithValue("@ErrorMessage", errorMessage.Length > 2000 ? errorMessage[..2000] : errorMessage);

            await command.ExecuteNonQueryAsync(cancellationToken);
        }

        public async Task<IAsyncDisposable> AcquireOrderPaymentLockAsync(int orderId, CancellationToken cancellationToken = default)
        {
            var lockKey = OrderPaymentLockNamespace | (uint)orderId;
            var connection = new NpgsqlConnection(_connectionString);
            try
            {
                await connection.OpenAsync(cancellationToken);
                await using var command = new NpgsqlCommand("SELECT pg_advisory_lock(@LockKey);", connection);
                command.Parameters.AddWithValue("@LockKey", lockKey);
                await command.ExecuteNonQueryAsync(cancellationToken);
                return new PostgresAdvisoryLockHandle(connection, lockKey);
            }
            catch
            {
                await connection.DisposeAsync();
                throw;
            }
        }

        private sealed class PostgresAdvisoryLockHandle : IAsyncDisposable
        {
            private readonly NpgsqlConnection _connection;
            private readonly long _lockKey;
            private int _disposed;

            public PostgresAdvisoryLockHandle(NpgsqlConnection connection, long lockKey)
            {
                _connection = connection;
                _lockKey = lockKey;
            }

            public async ValueTask DisposeAsync()
            {
                if (Interlocked.Exchange(ref _disposed, 1) != 0)
                {
                    return;
                }

                try
                {
                    if (_connection.State == System.Data.ConnectionState.Open)
                    {
                        await using var cmd = new NpgsqlCommand("SELECT pg_advisory_unlock(@LockKey);", _connection);
                        cmd.Parameters.AddWithValue("@LockKey", _lockKey);
                        await cmd.ExecuteNonQueryAsync();
                    }
                }
                catch
                {
                    // Connection disposal automatically releases session advisory locks.
                }
                finally
                {
                    await _connection.DisposeAsync();
                }
            }
        }
    }
}
