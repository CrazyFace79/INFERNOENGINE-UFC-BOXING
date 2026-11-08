#!/bin/bash

# A simple script to back up the Supabase database using pg_dump.
#
# Usage:
# 1. Set the SUPABASE_DB_URL environment variable.
#    export SUPABASE_DB_URL="postgres://postgres:[YOUR-PASSWORD]@[YOUR-DB-HOST]:5432/postgres"
# 2. Run the script: ./scripts/backup.sh

# Check if SUPABASE_DB_URL is set
if [ -z "$SUPABASE_DB_URL" ]; then
  echo "Error: SUPABASE_DB_URL environment variable is not set."
  echo "Please set it to your Supabase database connection string."
  exit 1
fi

# Define the backup directory
BACKUP_DIR="./supabase/backups"
mkdir -p $BACKUP_DIR

# Define the backup filename with a timestamp
FILENAME="backup_$(date +%Y-%m-%d_%H-%M-%S).sql"
BACKUP_PATH="$BACKUP_DIR/$FILENAME"

echo "Starting database backup..."

# Run pg_dump
pg_dump "$SUPABASE_DB_URL" > "$BACKUP_PATH"

# Check if the backup was successful
if [ $? -eq 0 ]; then
  echo "Backup successful! File created at: $BACKUP_PATH"
else
  echo "Error: Backup failed."
  exit 1
fi

# Optional: Compress the backup file
echo "Compressing backup file..."
gzip "$BACKUP_PATH"

if [ $? -eq 0 ]; then
  echo "Compression successful: ${BACKUP_PATH}.gz"
else
  echo "Warning: Compression failed."
fi

echo "Backup process complete."