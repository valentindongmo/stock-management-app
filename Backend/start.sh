#!/bin/bash
# ── Xav-Design Backend — Script de démarrage ──

echo "🔍 Vérification du port 5555..."
PID=$(lsof -ti:5555 2>/dev/null)
if [ -n "$PID" ]; then
  echo "⚠️  Port 5555 occupé par le processus $PID — arrêt en cours..."
  kill -9 $PID 2>/dev/null
  sleep 2
  echo "✅ Processus arrêté."
else
  echo "✅ Port 5555 libre."
fi

echo ""
echo "🚀 Démarrage du backend Xav-Design..."
echo "   → API : http://localhost:5555"
echo "   → Appuyez sur Ctrl+C pour arrêter"
echo ""
mvn spring-boot:run
