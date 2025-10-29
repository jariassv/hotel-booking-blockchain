#!/bin/bash

echo "🚀 Instalando dependencias para booking-hotel..."

# Limpiar completamente
echo "🧹 Limpiando archivos anteriores..."
rm -rf node_modules
rm -f package-lock.json
rm -f .next

# Verificar Node.js
echo "🔍 Verificando Node.js..."
node_version=$(node --version 2>/dev/null)
if [ $? -ne 0 ]; then
    echo "❌ Node.js no está instalado. Por favor instala Node.js 18 o superior."
    exit 1
fi

echo "✅ Node.js versión: $node_version"

# Instalar dependencias
echo "📦 Instalando dependencias..."
npm install

# Verificar instalación de Radix UI
echo "🔍 Verificando dependencias de Radix UI..."
if [ -d "node_modules/@radix-ui/react-dialog" ]; then
    echo "✅ @radix-ui/react-dialog instalado"
else
    echo "❌ @radix-ui/react-dialog NO instalado"
fi

if [ -d "node_modules/@radix-ui/react-checkbox" ]; then
    echo "✅ @radix-ui/react-checkbox instalado"
else
    echo "❌ @radix-ui/react-checkbox NO instalado"
fi

if [ -d "node_modules/@radix-ui/react-label" ]; then
    echo "✅ @radix-ui/react-label instalado"
else
    echo "❌ @radix-ui/react-label NO instalado"
fi

if [ -d "node_modules/@radix-ui/react-select" ]; then
    echo "✅ @radix-ui/react-select instalado"
else
    echo "❌ @radix-ui/react-select NO instalado"
fi

if [ -d "node_modules/@radix-ui/react-slot" ]; then
    echo "✅ @radix-ui/react-slot instalado"
else
    echo "❌ @radix-ui/react-slot NO instalado"
fi

if [ -d "node_modules/@radix-ui/react-tabs" ]; then
    echo "✅ @radix-ui/react-tabs instalado"
else
    echo "❌ @radix-ui/react-tabs NO instalado"
fi

# Crear archivo .env.local si no existe
if [ ! -f ".env.local" ]; then
    echo "📝 Creando archivo .env.local..."
    cat > .env.local << EOF
# Configuración del contrato inteligente
NEXT_PUBLIC_CONTRACT_ADDRESS=0xe7f1725E7734CE288F8367e1Bb143E90bb3F0512
NEXT_PUBLIC_ADMIN_ADDRESS=0xf39Fd6e51aad88F6F4ce6aB8827279cffFb92266

# Configuración de la red
NEXT_PUBLIC_CHAIN_ID=31337
NEXT_PUBLIC_CHAIN_NAME=Anvil Local
NEXT_PUBLIC_RPC_URL=http://localhost:8545
NEXT_PUBLIC_BLOCK_EXPLORER_URL=http://localhost:8545

# Configuración de la aplicación
NEXT_PUBLIC_APP_NAME=Hotel Booking NFT
NEXT_PUBLIC_APP_DESCRIPTION=Panel de gestión para hoteles
EOF
    echo "✅ Archivo .env.local creado"
else
    echo "✅ Archivo .env.local ya existe"
fi

echo ""
echo "🎉 ¡Instalación completada!"
echo ""
echo "📋 Próximos pasos:"
echo "1. Ejecutar: npm run dev"
echo "2. Abrir: http://localhost:3000"
echo "3. Conectar MetaMask a la red Anvil Local"
echo ""
echo "🔧 Si hay problemas:"
echo "- Verificar que Anvil esté ejecutándose en http://localhost:8545"
echo "- Verificar que MetaMask esté conectado a la red local"
echo "- Revisar la consola del navegador para errores"
