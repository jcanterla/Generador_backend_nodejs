// Importamos los modulos necesarios de Node.js
const fs = require('fs'); // Módulo para trabajar con el sistema de archivos
const path = require('path'); // Módulo para manejar rutas de archivos

// Definimos las carpetas que queremos crear dentro del proyecto
const carpetas = [
    'src',
    'src/config',           // Configuraciones generales (DB, variables, etc.)
    'src/controladores',    // Lógica que responde a las rutas
    'src/middlewares',      // Funciones intermedias para validaciones, etc.
    'src/modelos',          // Definición de modelos (si usas base de datos)
    'src/rutas',            // Definición de rutas del API
    'src/servicios',        // Lógica de negocio separada de controladores
    'src/utilidades',       // Funciones auxiliares o herramientas reutilizables
];

// Diccionario de archivos a crear, con su contenido inicial
const archivos = {
    '.env': `PUERTO=3000\nMONGO_URI=mongodb://localhost:27017/mi_basededatos\n`, // Archivo de variables de entorno     
    '.gitignore': `node_modules\n.env\n`,   // Para ignorar carpetas sensibles en Git
    'README.md': `# Proyecto Backend en Node.js con MongoDB\n\nEstructura generada automáticamente.`,

    // Archivo principal que arranca el servidor
    'src/servidor.js': `const app = require('./aplicacion');
    const PUERTO = process.env.PUERTO || 3000;
    
    app.listen(PUERTO, () => {
        console.log(\`✅ Servidor escuchando en http://localhost:\${PUERTO}\`);
    });
    `,

    // Configuración de Express + conexión a MongoDB
    'src/aplicacion.js': `const express = require('express');
    const mongoose = require('mongoose');
    const rutas = require('./rutas');
    const conectarDB = require('./config/db');

    require('dotenv').config();

    const app = express();

    // Conexión a la base de datos
    conectarDB();

    // Middleware para leer JSON
    app.use(express.json());

    // Definición de prefijo para las rutas de la API
    app.use('/api', rutas);

    module.exports = app;
    `,

    // Configuración de la base de datos MongoDB
    'src/config/db.js': `const mongoose = require('mongoose');

    // Función para conectar a la base de datos
    const conectarDB = async () => {
        try {
            await mongoose.connect(process.env.MONGO_URI, {
                useNewUrlParser: true,
                useUnifiedTopology: true,
            });
            console.log('🗄️  Conectado a MongoDB');
        } catch (error) {
            console.error('❌ Error al conectar con la base de datos:', error.message);
            process.exit(1); // Detiene la app si falla
        }
    };

    module.exports = conectarDB;
    `,


    // Enrutador principal
    'src/rutas/index.js': ` const express = require('express');
    const router = express.Router();

    // Importa las rutas de usuarios
    const rutasUsuarios = require('./usuarios.rutas');

    // Agrupa todas las rutas de usuarios bajo /api/usuarios
    router.use('/usuarios', rutasUsuarios);

    module.exports = router;
    `,

    // Rutas de usuario
    'src/rutas/usuarios.rutas.js': `const express = require('express');
    const router = express.Router();
    const UsuarioControlador = require('../controladores/usuarios.controlador');


    router.get('/', UsuarioControlador.obtenerUsuarios);
    router.post('/', UsuarioControlador.crearUsuario);

    module.exports = router;
    `,

    // Controlador de usuarios
    'src/controladores/usuarios.controlador.js': `const Usuario = require('../modelos/Usuario');

    // Obtener lista de usuarios
    exports.obtenerUsuarios = async (req, res) => {
        const usuarios = await Usuario.find();
        res.json(usuarios);
    };

    // Crear nuevo usuario
    exports.crearUsuario = async (req, res) => {
        const nuevo = new Usuario(req.body);
        await nuevo.save();
        res.status(201).json(nuevo);
    };
    `,

    // Modelo de usuario (esquema Mongoose)
    'src/modelos/Usuario.js': `const mongoose = require('mongoose');

    // Definimos el esquema del usuario
    const UsuarioSchema = new mongoose.Schema({
        nombre: { type: String, required: true },
        correo: { type: String, required: true, unique: true },
        edad: { type: Number }
    }, {
        timestamps: true
    });

    module.exports = mongoose.model('Usuario', UsuarioSchema);
    `,

};

// Crear las carpetas definidas si no existen
carpetas.forEach(dir => {
    if (!fs.existsSync(dir)) {
        fs.mkdirSync(dir, {recursive: true}); // Crea carpetas anidadas
        console.log('📁 Carpeta creada: ', dir);
    }
});

// Crear los archivos definidos con su contenido
Object.entries(archivos).forEach(([ruta, contenido]) => {
    if (!fs.existsSync(ruta)) {
        fs.writeFileSync(ruta, contenido); // Escribe el contenido inicial
        console.log('📄 Archivo creado: ', ruta);
    }
});

// Mensaje final con instrucciones al usuario
console.log('\n✅ Proyecto backend generado.');
console.log('\n🔧 Ahora ejecuta los siguientes comandos:');
console.log('   npm init -y');
console.log('   npm install express dotenv mongoose');
console.log('   npm install --save-dev nodemon');

console.log('\n✏️ Luego agrega en tu package.json:\n');
console.log(`"scripts": {
  "dev": "nodemon src/servidor.js",
  "start": "node src/servidor.js"
}`);

