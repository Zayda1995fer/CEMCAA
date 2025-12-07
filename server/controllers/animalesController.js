const db = require("../config/database");

// Función auxiliar para manejar campos NOT NULL.
// Asegura que si el valor es vacío o nulo, se use un valor por defecto.
const ensureValidValue = (value, defaultValue) => {
    return (value && String(value).trim().length > 0) ? value : defaultValue;
};

// ===============================================
// 🟢 Crear animal
// ===============================================
const crear = (req, res) => {
    const {
        nombre,
        especie,
        raza,
        sexo,
        edadAprox,
        tamano, // <-- Usando el nombre corregido
        marcas,
        rasgos,
        descripcion,
        estatus,
    } = req.body;

    const imagenFinal = req.file
        ? `http://localhost:3001/uploads/${req.file.filename}`
        : "https://www.shutterstock.com/es/image-vector/image-coming-soon-no-picture-video-2450891047";

    // Manejo de Campos NOT NULL (usando la función auxiliar)
    const nombreFinal = ensureValidValue(nombre, "Sin Nombre");
    const especieFinal = ensureValidValue(especie, "Otro"); 
    const razaFinal = ensureValidValue(raza, "Mestizo");
    const sexoFinal = ensureValidValue(sexo, "Macho"); 
    const edadFinal = ensureValidValue(edadAprox, "Desconocida");
    
    // 🔥 tamano ahora es VARCHAR y acepta "Pequeño" con Ñ.
    const tamanoFinal = ensureValidValue(tamano, "Mediano"); 

    const estatusFinal = ensureValidValue(estatus, "En Adopción");

    // Campos TEXT
    const marcasFinal = marcas || "";
    const rasgosFinal = rasgos || "";
    const descripcionFinal = descripcion || "";

    db.query(
        `INSERT INTO animales
            (nombre, especie, raza, sexo, edadAprox, tamano, marcas, rasgos, descripcion, imagenMain, estatus)
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        [
            nombreFinal,
            especieFinal,
            razaFinal,
            sexoFinal,
            edadFinal,
            tamanoFinal, // <-- ¡Listo para VARCHAR!
            marcasFinal,
            rasgosFinal,
            descripcionFinal,
            imagenFinal,
            estatusFinal,
        ],
        (err, result) => {
            if (err) {
                console.error("Error en crear:", err);
                return res.status(500).json({ error: "Error al registrar el animal", detalle: err.message });
            }
            res.json({
                mensaje: "Animal registrado con éxito",
                id: result.insertId,
            });
        }
    );
};

// ===============================================
// 🟠 Actualizar animal
// ===============================================
const actualizar = (req, res) => {
    const {
        Id,
        nombre,
        especie,
        raza,
        sexo,
        edadAprox,
        tamano, // <-- Usando el nombre corregido
        marcas,
        rasgos,
        descripcion,
        imagenMain,
        estatus,
    } = req.body;

    // Lógica para manejar la imagen (si se sube una nueva o se mantiene la existente)
    const imagenFinal = req.file
        ? `http://localhost:3001/uploads/${req.file.filename}`
        : imagenMain ||
        "https://www.shutterstock.com/es/image-vector/image-coming-soon-no-picture-video-2450891047";

    // Manejo de Campos NOT NULL
    const nombreFinal = ensureValidValue(nombre, "Sin Nombre");
    const especieFinal = ensureValidValue(especie, "Otro");
    const razaFinal = ensureValidValue(raza, "Mestizo");
    const sexoFinal = ensureValidValue(sexo, "Macho");
    const edadFinal = ensureValidValue(edadAprox, "Desconocida");

    // 🔥 tamano ahora es VARCHAR
    const tamanoFinal = ensureValidValue(tamano, "Mediano"); 
    
    const estatusFinal = ensureValidValue(estatus, "En Adopción");

    // Campos TEXT
    const marcasFinal = marcas || "";
    const rasgosFinal = rasgos || "";
    const descripcionFinal = descripcion || "";

    db.query(
        `UPDATE animales 
        SET nombre=?, especie=?, raza=?, sexo=?, edadAprox=?, tamano=?, marcas=?, rasgos=?, descripcion=?, imagenMain=?, estatus=?
        WHERE Id=?`,
        [
            nombreFinal,
            especieFinal,
            razaFinal,
            sexoFinal,
            edadFinal,
            tamanoFinal, // <-- ¡Listo para VARCHAR!
            marcasFinal,
            rasgosFinal,
            descripcionFinal,
            imagenFinal,
            estatusFinal,
            Id,
        ],
        (err) => {
            if (err) {
                console.error("Error en actualizar:", err);
                return res.status(500).json({ error: "Error al actualizar el animal", detalle: err.message });
            }
            res.json({ mensaje: "Animal actualizado con éxito" });
        }
    );
};

// ===============================================
// 🟡 Obtener todos los animales
// 🔵 Obtener 1 animal por ID
// 🔴 Eliminar animal
// ===============================================
// (Estas funciones no necesitan cambios, ya que solo hacen SELECT y DELETE)

const obtenerTodos = (req, res) => {
    db.query("SELECT * FROM animales", (err, result) => {
        if (err) {
            console.error(err);
            return res.status(500).json({ error: "Error al obtener los animales" });
        }
        res.json(result);
    });
};

const eliminar = (req, res) => {
    const { Id } = req.params;

    db.query("DELETE FROM animales WHERE Id=?", [Id], (err) => {
        if (err) {
            console.error(err);
            return res.status(500).json({ error: "Error al eliminar el animal" });
        }
        res.json({ mensaje: "Animal eliminado con éxito" });
    });
};

const obtenerPorId = (req, res) => {
    const { id } = req.params;

    db.query(
        "SELECT * FROM animales WHERE id = ?",
        [id],
        (err, result) => {
            if (err) {
                console.error(err);
                return res
                    .status(500)
                    .json({ error: "Error al obtener el animal" });
            }

            if (result.length === 0) {
                return res.status(404).json({ error: "Animal no encontrado" });
            }

            res.json(result[0]);
        }
    );
};

module.exports = {
    crear,
    obtenerTodos,
    actualizar,
    eliminar,
    obtenerPorId,
};