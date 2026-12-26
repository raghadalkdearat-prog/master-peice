# Wakeel

Wakeel connects clients with service providers to manage transactions, market cars and real estate, and book Dalilak guidance sessions.

[ Figma design ](https://www.figma.com/design/LibMKesxwFLuIP84ZIprOu/Untitled?node-id=0-1&p=f&t=5WkreLAcnX8hGPim-0)

## Project Deliverables

- [Graduation Presentation]([https://docs.google.com/presentation/d/1liEr1LqU0JgroPOuQAOK4K_ODoDS3ieC/edit?usp=drive_link&ouid=106012900194067854445&rtpof=true&sd=true](https://docs.google.com/presentation/d/1U8MMq-ST9W4s9QESjmZjElVz7wmRPAFR/edit?usp=sharing&ouid=106012900194067854445&rtpof=true&sd=true))
- [Project Documentation](https://docs.google.com/document/d/1qeUQktkoH9cK5g22_a9txpdiOcEa4j5b/edit?usp=sharing&ouid=106012900194067854445&rtpof=true&sd=true)

## Requirements

- .NET SDK 10.
- A local SQL Server instance. The initialization script was verified on SQL Server 2025.
- `sqlcmd` and a Windows account with permission to create a local database.

## First-time setup

Clone the repository and open its root directory. Initialize the database with

```powershell
sqlcmd -S localhost -E -C -b -f 65001 -i WakeelDB.sql
```

The script creates `WakeelDb` with tables, stored procedures, and reference data including roles, governorates, the service catalog, and organizations. It starts without accounts, transactions, payments, or conversations. The script stops if `WakeelDb` already exists.

The application defaults to Windows authentication against `WakeelDb` on `localhost`. If your SQL Server instance has a different name, update the server in the initialization command and set the connection string from the project directory

```powershell
dotnet user-secrets set "ConnectionStrings:DefaultConnection" "Server=YOUR_SQL_INSTANCE;Database=WakeelDb;Trusted_Connection=True;TrustServerCertificate=True"
```

From the repository root, run

```powershell
Set-Location Wakeel
dotnet restore
dotnet run --launch-profile https
```

Open [Wakeel locally](https://localhost:7270/). If the development HTTPS certificate is not trusted, run `dotnet dev-certs https --trust` and try again.

## Administrator account

Before the first launch, set these values from the `Wakeel` project directory. Replace the placeholders with your local values.

```powershell
dotnet user-secrets set "Seed:AdminEmail" "<ADMIN_EMAIL>"
dotnet user-secrets set "Seed:AdminPassword" "<STRONG_PASSWORD>"
dotnet user-secrets set "Seed:AdminFullName" "<ADMIN_NAME>"
```

The application creates the administrator account at startup when these values are configured. Clients and service providers can register through the sign-up page.

## Optional services

- **PayPal Sandbox** requires `PayPal:ClientId` and `PayPal:Secret` in `dotnet user-secrets`. Keep `PayPal:Mode` set to `Sandbox` for testing.
- **External email** requires SMTP settings under `PasswordRecovery`. In local development, if SMTP is not configured, confirmation and recovery emails are saved under `%LOCALAPPDATA%\Wakeel\PasswordRecovery`.
- **The AI assistant** requires a local Ollama installation. The default model in the project settings is `qwen3:8b`.

Keep passwords and service credentials in local settings and out of GitHub.
