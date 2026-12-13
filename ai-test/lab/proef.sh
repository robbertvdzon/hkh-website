#!/bin/bash
set -euo pipefail
cd "$(dirname "$0")"
umask 077
mvn -q compile dependency:build-classpath -Dmdep.outputFile=target/classpath
exec java -Xmx1g -cp "target/classes:$(cat target/classpath)" TrialsKt "$@"
