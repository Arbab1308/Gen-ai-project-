#!/bin/bash
# Village Marketplace - Automated Backup Script
# Comprehensive backup solution for MongoDB, Redis, and application data

set -euo pipefail

# Configuration
SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
PROJECT_ROOT="$(dirname "$SCRIPT_DIR")"
BACKUP_BASE_DIR="${PROJECT_ROOT}/backups"
LOG_FILE="${PROJECT_ROOT}/logs/backup.log"
TIMESTAMP=$(date +"%Y%m%d_%H%M%S")
RETENTION_DAYS=${BACKUP_RETENTION_DAYS:-30}

# Encryption settings
ENCRYPTION_ENABLED=${BACKUP_ENCRYPTION_ENABLED:-true}
GPG_RECIPIENT=${BACKUP_GPG_RECIPIENT:-"village-marketplace-backup@local"}

# Remote storage settings
REMOTE_BACKUP_ENABLED=${REMOTE_BACKUP_ENABLED:-false}
AWS_S3_BUCKET=${BACKUP_S3_BUCKET:-""}
AWS_REGION=${BACKUP_AWS_REGION:-"us-east-1"}

# Database connection settings
MONGODB_HOST=${MONGODB_HOST:-"localhost"}
MONGODB_PORT=${MONGODB_PORT:-"27017"}
MONGODB_DATABASE=${MONGODB_DATABASE:-"village_marketplace"}
MONGODB_USERNAME=${MONGODB_USERNAME:-""}
MONGODB_PASSWORD=${MONGODB_PASSWORD:-""}

REDIS_HOST=${REDIS_HOST:-"localhost"}
REDIS_PORT=${REDIS_PORT:-"6379"}
REDIS_PASSWORD=${REDIS_PASSWORD:-""}

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

# Logging function
log() {
    local level=$1
    shift
    local message="$*"
    local timestamp=$(date '+%Y-%m-%d %H:%M:%S')
    
    echo -e "${timestamp} [${level}] ${message}" | tee -a "$LOG_FILE"
}

log_info() {
    log "INFO" "${GREEN}$*${NC}"
}

log_warn() {
    log "WARN" "${YELLOW}$*${NC}"
}

log_error() {
    log "ERROR" "${RED}$*${NC}"
}

log_debug() {
    if [[ "${DEBUG:-false}" == "true" ]]; then
        log "DEBUG" "${BLUE}$*${NC}"
    fi
}

# Create backup directories
create_backup_dirs() {
    log_info "Creating backup directories..."
    
    mkdir -p "$BACKUP_BASE_DIR"/{mongodb,redis,files,logs}
    mkdir -p "$(dirname "$LOG_FILE")"
    
    # Set secure permissions
    chmod 750 "$BACKUP_BASE_DIR"
    chmod 640 "$LOG_FILE" 2>/dev/null || true
}

# MongoDB backup
backup_mongodb() {
    log_info "Starting MongoDB backup..."
    
    local backup_dir="${BACKUP_BASE_DIR}/mongodb/${TIMESTAMP}"
    mkdir -p "$backup_dir"
    
    # Build mongodump command
    local mongodump_cmd="mongodump"
    mongodump_cmd+=" --host ${MONGODB_HOST}:${MONGODB_PORT}"
    mongodump_cmd+=" --db ${MONGODB_DATABASE}"
    mongodump_cmd+=" --out ${backup_dir}"
    mongodump_cmd+=" --gzip"
    
    if [[ -n "$MONGODB_USERNAME" && -n "$MONGODB_PASSWORD" ]]; then
        mongodump_cmd+=" --username ${MONGODB_USERNAME}"
        mongodump_cmd+=" --password ${MONGODB_PASSWORD}"
        mongodump_cmd+=" --authenticationDatabase admin"
    fi
    
    # Execute backup
    if eval "$mongodump_cmd" 2>>"$LOG_FILE"; then
        local backup_size=$(du -sh "$backup_dir" | cut -f1)
        log_info "MongoDB backup completed successfully (Size: $backup_size)"
        
        # Create archive
        local archive_name="mongodb_${TIMESTAMP}.tar.gz"
        local archive_path="${BACKUP_BASE_DIR}/mongodb/${archive_name}"
        
        tar -czf "$archive_path" -C "$backup_dir" .
        rm -rf "$backup_dir"
        
        # Encrypt if enabled
        if [[ "$ENCRYPTION_ENABLED" == "true" ]]; then
            encrypt_file "$archive_path"
        fi
        
        echo "$archive_path"
    else
        log_error "MongoDB backup failed"
        return 1
    fi
}

# Redis backup
backup_redis() {
    log_info "Starting Redis backup..."
    
    local backup_dir="${BACKUP_BASE_DIR}/redis"
    mkdir -p "$backup_dir"
    
    # Build redis-cli command for BGSAVE
    local redis_cmd="redis-cli -h ${REDIS_HOST} -p ${REDIS_PORT}"
    
    if [[ -n "$REDIS_PASSWORD" ]]; then
        redis_cmd+=" -a ${REDIS_PASSWORD}"
    fi
    
    # Trigger background save
    if $redis_cmd BGSAVE 2>>"$LOG_FILE"; then
        log_info "Redis background save initiated"
        
        # Wait for BGSAVE to complete
        local max_wait=300  # 5 minutes max wait
        local wait_time=0
        
        while [[ $wait_time -lt $max_wait ]]; do
            if $redis_cmd LASTSAVE 2>/dev/null | grep -q "$(date +%s)"; then
                break
            fi
            sleep 5
            wait_time=$((wait_time + 5))
        done
        
        if [[ $wait_time -ge $max_wait ]]; then
            log_warn "Redis BGSAVE timeout, proceeding anyway"
        fi
        
        # Copy RDB file
        local rdb_source="/var/lib/redis/dump.rdb"  # Adjust path as needed
        local rdb_backup="${backup_dir}/redis_${TIMESTAMP}.rdb"
        
        # In Docker environment, copy from container
        if command -v docker >/dev/null 2>&1; then
            local redis_container=$(docker ps --filter "name=redis" --format "{{.Names}}" | head -1)
            if [[ -n "$redis_container" ]]; then
                docker cp "${redis_container}:/data/dump.rdb" "$rdb_backup" 2>>"$LOG_FILE"
            fi
        else
            cp "$rdb_source" "$rdb_backup" 2>>"$LOG_FILE" || true
        fi
        
        if [[ -f "$rdb_backup" ]]; then
            local backup_size=$(du -sh "$rdb_backup" | cut -f1)
            log_info "Redis backup completed successfully (Size: $backup_size)"
            
            # Compress
            gzip "$rdb_backup"
            rdb_backup="${rdb_backup}.gz"
            
            # Encrypt if enabled
            if [[ "$ENCRYPTION_ENABLED" == "true" ]]; then
                encrypt_file "$rdb_backup"
            fi
            
            echo "$rdb_backup"
        else
            log_error "Redis backup file not found"
            return 1
        fi
    else
        log_error "Redis backup failed"
        return 1
    fi
}

# Application files backup
backup_application_files() {
    log_info "Starting application files backup..."
    
    local backup_dir="${BACKUP_BASE_DIR}/files"
    local archive_name="app_files_${TIMESTAMP}.tar.gz"
    local archive_path="${backup_dir}/${archive_name}"
    
    # Backup critical application files
    local files_to_backup=(
        "${PROJECT_ROOT}/.env.template"
        "${PROJECT_ROOT}/docker-compose.yml"
        "${PROJECT_ROOT}/docker-compose.*.yml"
        "${PROJECT_ROOT}/nginx"
        "${PROJECT_ROOT}/mongodb"
        "${PROJECT_ROOT}/redis"
        "${PROJECT_ROOT}/scripts"
        "${PROJECT_ROOT}/SECURITY.md"
        "${PROJECT_ROOT}/README.md"
    )
    
    # Create file list that actually exists
    local existing_files=()
    for file in "${files_to_backup[@]}"; do
        if [[ -e "$file" ]]; then
            existing_files+=("$file")
        fi
    done
    
    if [[ ${#existing_files[@]} -gt 0 ]]; then
        tar -czf "$archive_path" -C "$PROJECT_ROOT" \
            --exclude='*.log' \
            --exclude='node_modules' \
            --exclude='backups' \
            --exclude='.git' \
            "${existing_files[@]/#$PROJECT_ROOT\//}" 2>>"$LOG_FILE"
        
        local backup_size=$(du -sh "$archive_path" | cut -f1)
        log_info "Application files backup completed successfully (Size: $backup_size)"
        
        # Encrypt if enabled
        if [[ "$ENCRYPTION_ENABLED" == "true" ]]; then
            encrypt_file "$archive_path"
        fi
        
        echo "$archive_path"
    else
        log_warn "No application files found to backup"
    fi
}

# Encrypt file using GPG
encrypt_file() {
    local file_path=$1
    
    if command -v gpg >/dev/null 2>&1; then
        log_debug "Encrypting file: $file_path"
        
        if gpg --trust-model always --encrypt -r "$GPG_RECIPIENT" "$file_path" 2>>"$LOG_FILE"; then
            rm "$file_path"  # Remove unencrypted file
            log_info "File encrypted successfully: ${file_path}.gpg"
        else
            log_warn "File encryption failed for: $file_path"
        fi
    else
        log_warn "GPG not available, skipping encryption"
    fi
}

# Upload to remote storage
upload_to_remote() {
    local file_path=$1
    
    if [[ "$REMOTE_BACKUP_ENABLED" != "true" ]]; then
        return 0
    fi
    
    if [[ -n "$AWS_S3_BUCKET" ]] && command -v aws >/dev/null 2>&1; then
        log_info "Uploading backup to S3: $AWS_S3_BUCKET"
        
        local s3_key="village-marketplace/$(basename "$file_path")"
        
        if aws s3 cp "$file_path" "s3://${AWS_S3_BUCKET}/${s3_key}" \
           --region "$AWS_REGION" \
           --storage-class STANDARD_IA 2>>"$LOG_FILE"; then
            log_info "Successfully uploaded to S3: $s3_key"
        else
            log_error "Failed to upload to S3: $file_path"
        fi
    else
        log_warn "AWS CLI not available or S3 bucket not configured"
    fi
}

# Clean old backups
cleanup_old_backups() {
    log_info "Cleaning up old backups (older than $RETENTION_DAYS days)..."
    
    local backup_types=("mongodb" "redis" "files")
    local total_removed=0
    
    for backup_type in "${backup_types[@]}"; do
        local backup_dir="${BACKUP_BASE_DIR}/${backup_type}"
        
        if [[ -d "$backup_dir" ]]; then
            local removed_count=$(find "$backup_dir" -name "*" -type f -mtime "+$RETENTION_DAYS" -delete -print | wc -l)
            total_removed=$((total_removed + removed_count))
            
            if [[ $removed_count -gt 0 ]]; then
                log_info "Removed $removed_count old $backup_type backup(s)"
            fi
        fi
    done
    
    log_info "Cleanup completed. Total files removed: $total_removed"
}

# Generate backup report
generate_backup_report() {
    local mongodb_backup=$1
    local redis_backup=$2
    local files_backup=$3
    
    local report_file="${BACKUP_BASE_DIR}/backup_report_${TIMESTAMP}.txt"
    
    cat > "$report_file" <<EOF
Village Marketplace Backup Report
================================
Date: $(date)
Timestamp: $TIMESTAMP

MongoDB Backup:
${mongodb_backup:-"FAILED"}

Redis Backup:
${redis_backup:-"FAILED"}

Application Files Backup:
${files_backup:-"SKIPPED"}

Backup Location: $BACKUP_BASE_DIR
Retention Policy: $RETENTION_DAYS days
Encryption: $ENCRYPTION_ENABLED
Remote Upload: $REMOTE_BACKUP_ENABLED

Total Backup Size: $(du -sh "$BACKUP_BASE_DIR" | cut -f1)

Status: $(if [[ -n "$mongodb_backup" && -n "$redis_backup" ]]; then echo "SUCCESS"; else echo "PARTIAL/FAILED"; fi)
EOF
    
    log_info "Backup report generated: $report_file"
    echo "$report_file"
}

# Verify backup integrity
verify_backups() {
    log_info "Verifying backup integrity..."
    
    local backup_files=(
        "${BACKUP_BASE_DIR}/mongodb/mongodb_${TIMESTAMP}.tar.gz"
        "${BACKUP_BASE_DIR}/redis/redis_${TIMESTAMP}.rdb.gz"
        "${BACKUP_BASE_DIR}/files/app_files_${TIMESTAMP}.tar.gz"
    )
    
    for backup_file in "${backup_files[@]}"; do
        # Check for encrypted version
        local check_file="$backup_file"
        if [[ "$ENCRYPTION_ENABLED" == "true" && -f "${backup_file}.gpg" ]]; then
            check_file="${backup_file}.gpg"
        fi
        
        if [[ -f "$check_file" ]]; then
            if [[ "$check_file" == *.gpg ]]; then
                log_info "✓ Backup exists (encrypted): $(basename "$check_file")"
            else
                # Verify tar/gzip integrity
                if [[ "$check_file" == *.tar.gz ]]; then
                    if tar -tzf "$check_file" >/dev/null 2>&1; then
                        log_info "✓ Backup integrity verified: $(basename "$check_file")"
                    else
                        log_error "✗ Backup integrity check failed: $(basename "$check_file")"
                    fi
                elif [[ "$check_file" == *.gz ]]; then
                    if gzip -t "$check_file" 2>/dev/null; then
                        log_info "✓ Backup integrity verified: $(basename "$check_file")"
                    else
                        log_error "✗ Backup integrity check failed: $(basename "$check_file")"
                    fi
                fi
            fi
        else
            log_warn "Backup file not found: $(basename "$backup_file")"
        fi
    done
}

# Main backup function
main() {
    log_info "=== Village Marketplace Backup Started ==="
    
    local start_time=$(date +%s)
    local mongodb_backup=""
    local redis_backup=""
    local files_backup=""
    
    # Create necessary directories
    create_backup_dirs
    
    # Perform backups
    mongodb_backup=$(backup_mongodb) || log_error "MongoDB backup failed"
    redis_backup=$(backup_redis) || log_error "Redis backup failed"
    files_backup=$(backup_application_files) || log_warn "Application files backup failed"
    
    # Upload to remote storage
    for backup_file in "$mongodb_backup" "$redis_backup" "$files_backup"; do
        if [[ -n "$backup_file" && -f "$backup_file" ]]; then
            upload_to_remote "$backup_file"
        fi
    done
    
    # Verify backups
    verify_backups
    
    # Generate report
    local report_file=$(generate_backup_report "$mongodb_backup" "$redis_backup" "$files_backup")
    
    # Cleanup old backups
    cleanup_old_backups
    
    local end_time=$(date +%s)
    local duration=$((end_time - start_time))
    
    log_info "=== Village Marketplace Backup Completed in ${duration}s ==="
    
    # Return appropriate exit code
    if [[ -n "$mongodb_backup" && -n "$redis_backup" ]]; then
        exit 0
    else
        exit 1
    fi
}

# Handle script arguments
case "${1:-}" in
    --mongodb-only)
        backup_mongodb
        ;;
    --redis-only)
        backup_redis
        ;;
    --files-only)
        backup_application_files
        ;;
    --cleanup)
        cleanup_old_backups
        ;;
    --verify)
        verify_backups
        ;;
    --help)
        echo "Usage: $0 [--mongodb-only|--redis-only|--files-only|--cleanup|--verify|--help]"
        echo ""
        echo "Options:"
        echo "  --mongodb-only  Backup only MongoDB"
        echo "  --redis-only    Backup only Redis"
        echo "  --files-only    Backup only application files"
        echo "  --cleanup       Clean up old backups"
        echo "  --verify        Verify existing backups"
        echo "  --help          Show this help message"
        echo ""
        echo "Environment variables:"
        echo "  BACKUP_RETENTION_DAYS       Number of days to keep backups (default: 30)"
        echo "  BACKUP_ENCRYPTION_ENABLED   Enable GPG encryption (default: true)"
        echo "  BACKUP_GPG_RECIPIENT         GPG recipient for encryption"
        echo "  REMOTE_BACKUP_ENABLED        Enable remote backup upload (default: false)"
        echo "  BACKUP_S3_BUCKET             S3 bucket for remote backups"
        echo "  DEBUG                        Enable debug logging (default: false)"
        exit 0
        ;;
    "")
        main
        ;;
    *)
        echo "Unknown option: $1"
        echo "Use --help for usage information"
        exit 1
        ;;
esac