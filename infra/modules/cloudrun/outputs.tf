output "api_service_url" {
  description = "The URL of the API service"
  value       = google_cloud_run_service.api_service.status[0].url
}

output "web_service_url" {
  description = "The URL of the web service"
  value       = google_cloud_run_service.web_service.status[0].url
}

output "ml_service_url" {
  description = "The URL of the ML service"
  value       = google_cloud_run_service.ml_service.status[0].url
}

output "api_service_name" {
  description = "The name of the API service"
  value       = google_cloud_run_service.api_service.name
}

output "web_service_name" {
  description = "The name of the web service"
  value       = google_cloud_run_service.web_service.name
}

output "ml_service_name" {
  description = "The name of the ML service"
  value       = google_cloud_run_service.ml_service.name
}

output "api_service_account" {
  description = "The service account email for the API service"
  value       = google_service_account.api_service.email
}

output "web_service_account" {
  description = "The service account email for the web service"
  value       = google_service_account.web_service.email
}

output "ml_service_account" {
  description = "The service account email for the ML service"
  value       = google_service_account.ml_service.email
}