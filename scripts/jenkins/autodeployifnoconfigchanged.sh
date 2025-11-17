#!/bin/sh

# we are doing our own error control
set +e

git fetch
UPSTREAM_BRANCH=`git status -b --porcelain=v2 | grep -m 1 "^# branch.upstream " | cut -d " " -f 3-`

COMMIT_COUNT=`git rev-list HEAD...$UPSTREAM_BRANCH --count`
if [ $COMMIT_COUNT -eq 0 ]
then
  echo "No changes were found on $UPSTREAM_BRANCH, project is up to date!"
  exit 0
fi

git diff --quiet $UPSTREAM_BRANCH config/
HAS_CONFIG_CHANGES=$?

if [ $HAS_CONFIG_CHANGES -ne 0 ]
then
  echo "Config changes were found on $UPSTREAM_BRANCH found, not deploying"
  exit 1
else
  echo "$UPSTREAM_BRANCH doesn't have any config changes, lets deploy..."

  # Enable write to prevent git pull errors if something was modified inside there
  chmod +w web/sites/default
  git pull
  STATUS_PULL=$?
  # Remove write commend as per Drupal's default
  chmod -w web/sites/default

  drush -y cr
  drush -y updb

  exit 0
fi
