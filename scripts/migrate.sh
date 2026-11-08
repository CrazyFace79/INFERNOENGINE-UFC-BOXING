#!/bin/bash

# A simple script to apply Supabase database migrations.
# This is a wrapper around the Supabase CLI.
#
# Usage: ./scripts/migrate.sh

echo "Applying new database migrations..."

# Check if Supabase CLI is installed
if ! command -v npx supabase &> /dev/null
then
    echo "Supabase CLI not found. Please run 'npm install supabase --save-dev'"
    exit 1
fi

# Run the database migration command
npx supabase db push

if [ $? -eq 0 ]; then
  echo "Migrations applied successfully."
else
  echo "Error: Failed to apply migrations. Check the output above for details."
  exit 1
fi