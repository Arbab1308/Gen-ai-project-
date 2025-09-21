output "instance_name" {
  description = "The name of the CloudSQL instance"
  value       = google_sql_database_instance.main.name
}

output "connection_string" {
  description = "The connection string for the database"
  value       = "postgresql://${google_sql_user.main.name}:${random_password.db_password.result}@${google_sql_database_instance.main.private_ip_address}:5432/${google_sql_database.main.name}"
  sensitive   = true
}

output "private_ip" {
  description = "The private IP address of the CloudSQL instance"
  value       = google_sql_database_instance.main.private_ip_address
}

output "database_name" {
  description = "The name of the main database"
  value       = google_sql_database.main.name
}

output "database_user" {
  description = "The database user name"
  value       = google_sql_user.main.name
}

output "database_password_secret" {
  description = "The Secret Manager secret containing the database password"
  value       = google_secret_manager_secret.db_password.name
}

output "auth_database_name" {
  description = "The name of the auth service database"
  value       = google_sql_database.auth_db.name
}

output "product_database_name" {
  description = "The name of the product service database"
  value       = google_sql_database.product_db.name
}

output "user_database_name" {
  description = "The name of the user service database"
  value       = google_sql_database.user_db.name
}