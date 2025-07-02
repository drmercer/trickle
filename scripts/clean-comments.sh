#!/bin/bash

AUTHOR="google-labs-jules[bot]"      # Change this to your git author name
REGEX=' //'

git grep -n "$REGEX" -- "*.ts" "*.tsx" "*.astro" | sort -t: -k2,2nr | while IFS=: read -r file lineno line; do
  blame_author=$(git blame -L "$lineno","$lineno" --line-porcelain "$file" | grep "^author " | cut -d' ' -f2-)
  if [[ "$blame_author" == "$AUTHOR" ]]; then
    # If the line is entirely a comment, delete the whole line
    if [[ "$line" =~ ^[[:space:]]*// ]]; then
      sed -i "${lineno}d" "$file"
      echo "Deleted comment line in $file at line $lineno"
    else
      # Remove the comment part in-place
      sed -i "${lineno}s|[[:space:]]*//.*||" "$file"
      echo "Stripped comment in $file at line $lineno"
    fi
  fi
done
