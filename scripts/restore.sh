#!/bin/bash
# Village Marketplace - Backup Restore Script
# Disaster recovery and backup restoration utility

set -euo pipefail

# Configuration
SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
PROJECT_ROOT="$(dirname "$SCRIPT_DIR")"
BACKUP_BASE_DIR="${PROJECT_ROOT}/backups"
LOG_FILE="${PROJECT_ROOT}/logs/restore.log"

# Database connection settings
MONGODB_HOST=${MONGODB_HOST:-"localhost"}
MONGODB_PORT=${MONGODB_PORT:-"27017"}
MONGODB_DATABASE=${MONGODB_DATABASE:-"village_marketplace"}
MONGODB_USERNAME=${MONGODB_USERNAME:-""}
MONGODB_PASSWORD=${MONGODB_PASSWORD:-""}

REDIS_HOST=${REDIS_HOST:-"localhost"}
REDIS_PORT=${REDIS_PORT:-"6379"}
REDIS_PASSWORD=${REDIS_PASSWORD:-""}

# Encryption settings
GPG_RECIPIENT=${BACKUP_GPG_RECIPIENT:-"village-marketplace-backup@local"}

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

# Decrypt file using GPG
decrypt_file() {
    local encrypted_file=$1
    local decrypted_file="${encrypted_file%.gpg}"
    
    if [[ ! -f "$encrypted_file" ]]; then
        log_error "Encrypted file not found: $encrypted_file"
        return 1
    fi
    
    if command -v gpg >/dev/null 2>&1; then
        log_info "Decrypting file: $encrypted_file"
        
        if gpg --quiet --decrypt --output "$decrypted_file" "$encrypted_file" 2>>"$LOG_FILE"; then
            log_info "File decrypted successfully: $decrypted_file"
            echo "$decrypted_file"
        else
            log_error "File decryption failed for: $encrypted_file"
            return 1
        fi
    else
        log_error "GPG not available for decryption"
        return 1
    fi
}

# List available backups
list_backups() {
    log_info "Available backups in $BACKUP_BASE_DIR:"
    echo ""
    
    if [[ ! -d "$BACKUP_BASE_DIR" ]]; then
        log_warn "Backup directory does not exist"
        return 1
    fi
    
    local backup_types=("mongodb" "redis" "files")
    local found_backups=false
    
    for backup_type in "${backup_types[@]}"; do
        local backup_dir="${BACKUP_BASE_DIR}/${backup_type}"
        
        if [[ -d "$backup_dir" ]]; then
            local backups=$(find "$backup_dir" -name "*.tar.gz" -o -name "*.rdb.gz" -o -name "*.gpg" | sort -r)
            
            if [[ -n "$backups" ]]; then
                echo "📦 ${backup_type^^} Backups:"
                while IFS= read -r backup; do
                    local size=$(du -sh "$backup" | cut -f1)
                    local date=$(stat -c %y "$backup" | cut -d' ' -f1,2 | cut -d'.' -f1)
                    echo "  $(basename "$backup") ($size) - $date"
                done <<< "$backups"
                echo ""
                found_backups=true
            fi
        fi
    done
    
    if [[ "$found_backups" != "true" ]]; then
        log_warn "No backups found"
        return 1
    fi
}

# Restore MongoDB from backup
restore_mongodb() {
    local backup_file=$1
    local force=${2:-false}
    
    log_info "Starting MongoDB restore from: $(basename "$backup_file")"
    
    # Check if backup file exists
    if [[ ! -f "$backup_file" ]]; then
        log_error "MongoDB backup file not found: $backup_file"
        return 1
    fi
    
    # Handle encrypted backups
    local working_file="$backup_file"
    if [[ "$backup_file" == *.gpg ]]; then
        working_file=$(decrypt_file "$backup_file") || return 1
    fi
    
    # Create temporary extraction directory
    local temp_dir="/tmp/mongodb_restore_$$"
    mkdir -p "$temp_dir"
    
    # Extract backup
    log_info "Extracting MongoDB backup..."
    if ! tar -xzf "$working_file" -C "$temp_dir" 2>>"$LOG_FILE"; then
        log_error "Failed to extract MongoDB backup"
        rm -rf "$temp_dir"
        [[ "$working_file" != "$backup_file" ]] && rm -f "$working_file"
        return 1
    fi
    
    # Build mongorestore command
    local mongorestore_cmd="mongorestore"
    mongorestore_cmd+=" --host ${MONGODB_HOST}:${MONGODB_PORT}"
    mongorestore_cmd+=" --db ${MONGODB_DATABASE}"
    
    if [[ -n "$MONGODB_USERNAME" && -n "$MONGODB_PASSWORD" ]]; then
        mongorestore_cmd+=" --username ${MONGODB_USERNAME}"
        mongorestore_cmd+=" --password ${MONGODB_PASSWORD}"
        mongorestore_cmd+=" --authenticationDatabase admin"
    fi
    
    if [[ "$force" == "true" ]]; then
        mongorestore_cmd+=" --drop"
        log_warn "Force restore enabled - existing data will be dropped"
    fi
    
    mongorestore_cmd+=" --gzip"
    mongorestore_cmd+=" ${temp_dir}/${MONGODB_DATABASE}"
    
    # Confirm restore if not in force mode
    if [[ "$force" != "true" ]]; then
        echo -n "This will restore MongoDB database '$MONGODB_DATABASE'. Continue? [y/N]: "
        read -r response
        if [[ "$response" != "y" && "$response" != "Y" ]]; then
            log_info "MongoDB restore cancelled by user"
            rm -rf "$temp_dir"
            [[ "$working_file" != "$backup_file" ]] && rm -f "$working_file"
            return 0
        fi
    fi
    
    # Execute restore
    log_info "Executing MongoDB restore..."
    if eval "$mongorestore_cmd" 2>>"$LOG_FILE"; then
        log_info "MongoDB restore completed successfully"
    else
        log_error "MongoDB restore failed"
        rm -rf "$temp_dir"
        [[ "$working_file" != "$backup_file" ]] && rm -f "$working_file"
        return 1
    fi
    
    # Cleanup
    rm -rf "$temp_dir"
    [[ "$working_file" != "$backup_file" ]] && rm -f "$working_file"
    
    log_info "MongoDB restore cleanup completed"
    return 0
}

# Restore Redis from backup
restore_redis() {
    local backup_file=$1
    local force=${2:-false}
    
    log_info "Starting Redis restore from: $(basename "$backup_file")"
    
    # Check if backup file exists
    if [[ ! -f "$backup_file" ]]; then
        log_error "Redis backup file not found: $backup_file"
        return 1
    fi
    
    # Handle encrypted backups
    local working_file="$backup_file"
    if [[ "$backup_file" == *.gpg ]]; then
        working_file=$(decrypt_file "$backup_file") || return 1
    fi
    
    # Extract RDB file
    local temp_rdb="/tmp/redis_restore_$$.rdb"
    
    log_info "Extracting Redis backup..."
    if ! gunzip -c "$working_file" > "$temp_rdb" 2>>"$LOG_FILE"; then
        log_error "Failed to extract Redis backup"
        rm -f "$temp_rdb"
        [[ "$working_file" != "$backup_file" ]] && rm -f "$working_file"
        return 1
    fi
    
    # Confirm restore if not in force mode
    if [[ "$force" != "true" ]]; then
        echo -n "This will restore Redis data and overwrite existing keys. Continue? [y/N]: "
        read -r response
        if [[ "$response" != "y" && "$response" != "Y" ]]; then
            log_info "Redis restore cancelled by user"
            rm -f "$temp_rdb"
            [[ "$working_file" != "$backup_file" ]] && rm -f "$working_file"
            return 0
        fi
    fi
    
    # Build redis-cli command
    local redis_cmd="redis-cli -h ${REDIS_HOST} -p ${REDIS_PORT}"
    
    if [[ -n "$REDIS_PASSWORD" ]]; then
        redis_cmd+=" -a ${REDIS_PASSWORD}"
    fi
    
    # Stop Redis writes and flush existing data if force mode
    if [[ "$force" == "true" ]]; then
        log_warn "Force restore enabled - flushing existing Redis data"
        $redis_cmd FLUSHALL 2>>"$LOG_FILE" || true
    fi
    
    # In Docker environment, copy to container
    if command -v docker >/dev/null 2>&1; then
        local redis_container=$(docker ps --filter "name=redis" --format "{{.Names}}" | head -1)
        if [[ -n "$redis_container" ]]; then
            log_info "Copying RDB file to Redis container..."
            
            # Stop Redis temporarily
            docker exec "$redis_container" redis-cli SHUTDOWN NOSAVE 2>/dev/null || true
            sleep 2
            
            # Copy RDB file
            docker cp "$temp_rdb" "${redis_container}:/data/dump.rdb"
            
            # Restart Redis container
            docker restart "$redis_container" 2>>"$LOG_FILE"
            
            # Wait for Redis to start
            local max_wait=30
            local wait_time=0
            while [[ $wait_time -lt $max_wait ]]; do
                if $redis_cmd ping 2>/dev/null | grep -q "PONG"; then
                    break
                fi
                sleep 1
                wait_time=$((wait_time + 1))
            done
            
            if [[ $wait_time -ge $max_wait ]]; then
                log_error "Redis did not start within timeout"
                rm -f "$temp_rdb"
                [[ "$working_file" != "$backup_file" ]] && rm -f "$working_file"
                return 1
            fi
            
            log_info "Redis restore completed successfully"
        else
            log_error "Redis container not found"
            rm -f "$temp_rdb"
            [[ "$working_file" != "$backup_file" ]] && rm -f "$working_file"
            return 1
        fi
    else
        # Direct file system restore (not recommended for production)
        log_warn "Direct file system restore - Redis service should be stopped"
        local redis_data_dir="/var/lib/redis"  # Adjust as needed
        
        if [[ -d "$redis_data_dir" ]]; then
            cp "$temp_rdb" "${redis_data_dir}/dump.rdb"
            chown redis:redis "${redis_data_dir}/dump.rdb" 2>/dev/null || true
            log_info "RDB file copied to Redis data directory"
            log_warn "Please restart Redis service to load the restored data"
        else
            log_error "Redis data directory not found: $redis_data_dir"
            rm -f "$temp_rdb"
            [[ "$working_file" != "$backup_file" ]] && rm -f "$working_file"
            return 1
        fi
    fi
    
    # Cleanup
    rm -f "$temp_rdb"
    [[ "$working_file" != "$backup_file" ]] && rm -f "$working_file"
    
    log_info "Redis restore cleanup completed"
    return 0
}

# Restore application files
restore_application_files() {
    local backup_file=$1
    local force=${2:-false}
    
    log_info "Starting application files restore from: $(basename "$backup_file")"
    
    # Check if backup file exists
    if [[ ! -f "$backup_file" ]]; then
        log_error "Application files backup not found: $backup_file"
        return 1
    fi
    
    # Handle encrypted backups
    local working_file="$backup_file"
    if [[ "$backup_file" == *.gpg ]]; then
        working_file=$(decrypt_file "$backup_file") || return 1
    fi
    
    # Confirm restore if not in force mode
    if [[ "$force" != "true" ]]; then
        echo -n "This will restore application configuration files. Continue? [y/N]: "
        read -r response
        if [[ "$response" != "y" && "$response" != "Y" ]]; then
            log_info "Application files restore cancelled by user"
            [[ "$working_file" != "$backup_file" ]] && rm -f "$working_file"
            return 0
        fi
    fi
    
    # Extract files
    log_info "Extracting application files..."
    if tar -xzf "$working_file" -C "$PROJECT_ROOT" 2>>"$LOG_FILE"; then
        log_info "Application files restored successfully"
    else
        log_error "Application files restore failed"
        [[ "$working_file" != "$backup_file" ]] && rm -f "$working_file"
        return 1
    fi
    
    # Cleanup
    [[ "$working_file" != "$backup_file" ]] && rm -f "$working_file"
    
    log_info "Application files restore completed"
    return 0
}

# Download backup from remote storage
download_from_remote() {
    local backup_name=$1
    local backup_type=$2
    
    if [[ -z "$AWS_S3_BUCKET" ]] || ! command -v aws >/dev/null 2>&1; then
        log_error "AWS CLI not available or S3 bucket not configured"
        return 1
    fi
    
    local s3_key="village-marketplace/${backup_name}"
    local local_path="${BACKUP_BASE_DIR}/${backup_type}/${backup_name}"
    
    mkdir -p "$(dirname "$local_path")"
    
    log_info "Downloading backup from S3: $s3_key"
    
    if aws s3 cp "s3://${AWS_S3_BUCKET}/${s3_key}" "$local_path" \
       --region "${AWS_REGION:-us-east-1}" 2>>"$LOG_FILE"; then
        log_info "Successfully downloaded from S3: $backup_name"
        echo "$local_path"
    else
        log_error "Failed to download from S3: $backup_name"
        return 1
    fi
}

# Main restore function
restore_full() {
    local backup_timestamp=$1
    local force=${2:-false}
    
    log_info "=== Starting Full Restore for timestamp: $backup_timestamp ==="
    
    local mongodb_backup="${BACKUP_BASE_DIR}/mongodb/mongodb_${backup_timestamp}.tar.gz"
    local redis_backup="${BACKUP_BASE_DIR}/redis/redis_${backup_timestamp}.rdb.gz"
    local files_backup="${BACKUP_BASE_DIR}/files/app_files_${backup_timestamp}.tar.gz"
    
    # Check for encrypted versions
    [[ -f "${mongodb_backup}.gpg" ]] && mongodb_backup="${mongodb_backup}.gpg"
    [[ -f "${redis_backup}.gpg" ]] && redis_backup="${redis_backup}.gpg"
    [[ -f "${files_backup}.gpg" ]] && files_backup="${files_backup}.gpg"
    
    local restore_count=0
    local total_restores=0
    
    # Restore MongoDB
    if [[ -f "$mongodb_backup" ]]; then
        total_restores=$((total_restores + 1))
        if restore_mongodb "$mongodb_backup" "$force"; then
            restore_count=$((restore_count + 1))
        fi
    else
        log_warn "MongoDB backup not found: $mongodb_backup"
    fi
    
    # Restore Redis
    if [[ -f "$redis_backup" ]]; then
        total_restores=$((total_restores + 1))
        if restore_redis "$redis_backup" "$force"; then
            restore_count=$((restore_count + 1))
        fi
    else
        log_warn "Redis backup not found: $redis_backup"
    fi
    
    # Restore application files
    if [[ -f "$files_backup" ]]; then
        total_restores=$((total_restores + 1))
        if restore_application_files "$files_backup" "$force"; then
            restore_count=$((restore_count + 1))
        fi
    else
        log_warn "Application files backup not found: $files_backup"
    fi
    
    log_info "=== Full Restore Completed: $restore_count/$total_restores successful ==="
    
    if [[ $restore_count -eq $total_restores && $total_restores -gt 0 ]]; then
        return 0
    else
        return 1
    fi
}

# Show usage information
show_usage() {
    echo "Village Marketplace Backup Restore Script"
    echo ""
    echo "Usage: $0 [OPTIONS] COMMAND [ARGUMENTS]"
    echo ""
    echo "Commands:"
    echo "  list                          List available backups"
    echo "  restore-mongodb FILE [--force]  Restore MongoDB from backup file"
    echo "  restore-redis FILE [--force]    Restore Redis from backup file"
    echo "  restore-files FILE [--force]    Restore application files from backup"
    echo "  restore-full TIMESTAMP [--force] Restore all components from timestamp"
    echo "  download-remote NAME TYPE       Download backup from remote storage"
    echo ""
    echo "Options:"
    echo "  --force                       Skip confirmation prompts"
    echo "  --debug                       Enable debug logging"
    echo "  --help                        Show this help message"
    echo ""
    echo "Examples:"
    echo "  $0 list"
    echo "  $0 restore-mongodb mongodb_20241220_143022.tar.gz"
    echo "  $0 restore-full 20241220_143022 --force"
    echo "  $0 download-remote mongodb_20241220_143022.tar.gz mongodb"
    echo ""
    echo "Environment variables:"
    echo "  MONGODB_HOST, MONGODB_PORT, MONGODB_USERNAME, MONGODB_PASSWORD"
    echo "  REDIS_HOST, REDIS_PORT, REDIS_PASSWORD"
    echo "  AWS_S3_BUCKET, AWS_REGION (for remote downloads)"
    echo "  BACKUP_GPG_RECIPIENT (for encrypted backups)"
    echo "  DEBUG (enable debug logging)"
}

# Main script logic
main() {
    # Create log directory
    mkdir -p "$(dirname "$LOG_FILE")"
    
    # Parse global options
    local force=false
    local debug=false
    
    while [[ $# -gt 0 ]]; do
        case $1 in
            --force)
                force=true
                shift
                ;;
            --debug)
                debug=true
                export DEBUG=true
                shift
                ;;
            --help)
                show_usage
                exit 0
                ;;
            *)
                break
                ;;
        esac
    done
    
    # Parse command
    case "${1:-}" in
        list)
            list_backups
            ;;
        restore-mongodb)
            if [[ -z "${2:-}" ]]; then
                log_error "MongoDB backup file required"
                show_usage
                exit 1
            fi
            restore_mongodb "$2" "$force"
            ;;
        restore-redis)
            if [[ -z "${2:-}" ]]; then
                log_error "Redis backup file required"
                show_usage
                exit 1
            fi
            restore_redis "$2" "$force"
            ;;
        restore-files)
            if [[ -z "${2:-}" ]]; then
                log_error "Application files backup required"
                show_usage
                exit 1
            fi
            restore_application_files "$2" "$force"
            ;;
        restore-full)
            if [[ -z "${2:-}" ]]; then
                log_error "Backup timestamp required"
                show_usage
                exit 1
            fi
            restore_full "$2" "$force"
            ;;
        download-remote)
            if [[ -z "${2:-}" || -z "${3:-}" ]]; then
                log_error "Backup name and type required"
                show_usage
                exit 1
            fi
            download_from_remote "$2" "$3"
            ;;
        "")
            log_error "No command specified"
            show_usage
            exit 1
            ;;
        *)
            log_error "Unknown command: $1"
            show_usage
            exit 1
            ;;
    esac
}

# Run main function with all arguments
main "$@"