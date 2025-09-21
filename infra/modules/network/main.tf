# Network Module - VPC and Subnets
# Creates the networking infrastructure for Village Marketplace

# VPC Network
resource "google_compute_network" "main" {
  name                    = "${var.network_name}-${var.environment}"
  auto_create_subnetworks = false
  description             = "VPC network for ${var.environment} environment"

  depends_on = [google_project_service.compute_service]
}

# Public Subnet (for load balancers, NAT gateway)
resource "google_compute_subnetwork" "public" {
  name          = "${var.network_name}-public-${var.environment}"
  ip_cidr_range = "10.0.1.0/24"
  region        = var.region
  network       = google_compute_network.main.id
  description   = "Public subnet for ${var.environment} environment"

  secondary_ip_range {
    range_name    = "services-range"
    ip_cidr_range = "10.1.0.0/16"
  }

  secondary_ip_range {
    range_name    = "pods-range"
    ip_cidr_range = "10.2.0.0/16"
  }
}

# Private Subnet (for Cloud Run, CloudSQL)
resource "google_compute_subnetwork" "private" {
  name          = "${var.network_name}-private-${var.environment}"
  ip_cidr_range = "10.0.2.0/24"
  region        = var.region
  network       = google_compute_network.main.id
  description   = "Private subnet for ${var.environment} environment"

  private_ip_google_access = true
}

# Cloud Router for NAT Gateway
resource "google_compute_router" "main" {
  name    = "${var.network_name}-router-${var.environment}"
  region  = var.region
  network = google_compute_network.main.id
}

# NAT Gateway for outbound internet access from private subnet
resource "google_compute_router_nat" "main" {
  name   = "${var.network_name}-nat-${var.environment}"
  router = google_compute_router.main.name
  region = var.region

  nat_ip_allocate_option             = "AUTO_ONLY"
  source_subnetwork_ip_ranges_to_nat = "ALL_SUBNETWORKS_ALL_IP_RANGES"

  log_config {
    enable = true
    filter = "ERRORS_ONLY"
  }
}

# VPC Connector for Cloud Run
resource "google_vpc_access_connector" "main" {
  name          = "${var.network_name}-connector-${var.environment}"
  region        = var.region
  ip_cidr_range = "10.0.3.0/28"
  network       = google_compute_network.main.name

  depends_on = [google_project_service.vpcaccess_service]
}

# Firewall Rules
resource "google_compute_firewall" "allow_internal" {
  name    = "${var.network_name}-allow-internal-${var.environment}"
  network = google_compute_network.main.name

  allow {
    protocol = "tcp"
    ports    = ["0-65535"]
  }

  allow {
    protocol = "udp"
    ports    = ["0-65535"]
  }

  allow {
    protocol = "icmp"
  }

  source_ranges = ["10.0.0.0/8"]
}

resource "google_compute_firewall" "allow_ssh" {
  name    = "${var.network_name}-allow-ssh-${var.environment}"
  network = google_compute_network.main.name

  allow {
    protocol = "tcp"
    ports    = ["22"]
  }

  source_ranges = ["0.0.0.0/0"]
  target_tags   = ["ssh-access"]
}

# Enable required APIs
resource "google_project_service" "compute_service" {
  service = "compute.googleapis.com"

  disable_dependent_services = true
}

resource "google_project_service" "vpcaccess_service" {
  service = "vpcaccess.googleapis.com"

  disable_dependent_services = true
}