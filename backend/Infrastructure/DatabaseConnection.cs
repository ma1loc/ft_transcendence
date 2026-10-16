using Microsoft.Data.SqlClient;

namespace Infrastructure;

public static class DatabaseConnection
{
    public static string FromSecretFile(string? server, string? database, string? user, string? passwordFile, string? timeout)
    {
        var path = passwordFile ?? "/run/secrets/db_sa_password";
        if (!File.Exists(path))
        {
            throw new InvalidOperationException(
                "Database password file is missing. Set DB_SA_PASSWORD_FILE to a readable secret file " +
                "or provide a connection string through configuration.");
        }

        var password = File.ReadAllText(path).Trim();
        if (string.IsNullOrWhiteSpace(password))
        {
            throw new InvalidOperationException("Database password file is empty.");
        }

        if (!int.TryParse(timeout, out int connectTimeout))
        {
            connectTimeout = 60;
        }
        return new SqlConnectionStringBuilder
        {
            DataSource = server ?? "mssql,1433",
            InitialCatalog = database ?? "Ecommerce",
            UserID = user ?? "sa",
            Password = password,
            ConnectTimeout = connectTimeout,
            Encrypt = true,
            TrustServerCertificate = true
        }.ConnectionString;
    }
}
