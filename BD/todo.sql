DROP TABLE IF EXISTS comentario CASCADE;
DROP TABLE IF EXISTS usuario_tarea CASCADE;
DROP TABLE IF EXISTS tarea CASCADE;
DROP TABLE IF EXISTS categoria CASCADE;
DROP TABLE IF EXISTS usuario CASCADE;

-- TABLAS PRINCIPALES
CREATE TABLE usuario (
    id SERIAL PRIMARY KEY,
    nombre VARCHAR(100) NOT NULL,
    email VARCHAR(100) NOT NULL UNIQUE,
    password VARCHAR(255) NOT NULL
);

CREATE TABLE categoria (
    id SERIAL PRIMARY KEY,
    nombre VARCHAR(50) NOT NULL,
    descripcion TEXT,
    color VARCHAR(20)
);

-- TAREA
CREATE TABLE tarea (
    id SERIAL PRIMARY KEY,
    titulo VARCHAR(100) NOT NULL,
    descripcion TEXT,
    story_points INT CHECK (story_points >= 0),
    fecha_entrega DATE,
    estado VARCHAR(30) NOT NULL DEFAULT 'PENDIENTE',
    url VARCHAR(255),
    archivo VARCHAR(255),

    usuario_creador_id INT NOT NULL,
    categoria_id INT,
    tarea_padre_id INT,

    CONSTRAINT fk_usuario_creador
        FOREIGN KEY (usuario_creador_id)
        REFERENCES usuario(id),

    CONSTRAINT fk_categoria
        FOREIGN KEY (categoria_id)
        REFERENCES categoria(id),

    CONSTRAINT fk_tarea_padre
        FOREIGN KEY (tarea_padre_id)
        REFERENCES tarea(id)  
);

-- COMENTARIO
CREATE TABLE comentario (
    id SERIAL PRIMARY KEY,
    contenido TEXT NOT NULL,
    fecha_comentario TIMESTAMP NOT NULL,

    usuario_id INT NOT NULL,
    tarea_id INT NOT NULL,

    CONSTRAINT fk_usuario_comentario
        FOREIGN KEY (usuario_id)
        REFERENCES usuario(id),
    
    CONSTRAINT fk_tarea_comentario
        FOREIGN KEY (tarea_id)
        REFERENCES tarea(id)  
);

-- TABLA N:N USUARIO - TAREA
CREATE TABLE usuario_tarea (
    usuario_id INT,
    tarea_id INT,

    PRIMARY KEY (usuario_id, tarea_id),

    CONSTRAINT fk_usuario_asignado
        FOREIGN KEY (usuario_id)
        REFERENCES usuario(id),
    
    CONSTRAINT fk_tarea_asignada
        FOREIGN KEY (tarea_id)
        REFERENCES tarea(id)
);

INSERT INTO usuario (nombre, email, password) VALUES
('Admin', 'admin@test.com', '1234'),
('Ana', 'ana@test.com', 'abcd');

INSERT INTO categoria (nombre, descripcion) VALUES
('Backend', 'Servidor'),
('Frontend', 'Interfaz');

INSERT INTO tarea (titulo, descripcion, story_points, fecha_entrega, estado, usuario_creador_id, categoria_id) VALUES
('Crear base de datos', 'Diseñar y crear la base de datos para la aplicación', 5, '2024-07-01', 'PENDIENTE', 1, 1),
('Desarrollar API REST', 'Implementar la API REST para la gestión de tareas', 8, '2024-07-10', 'PENDIENTE', 1, 1),
('Diseñar interfaz de usuario', 'Crear el diseño de la interfaz de usuario para la aplicación', 3, '2024-07-05', 'PENDIENTE', 2, 2);

-- cd ~/Documents/BasedeDatos/Proyecto/todo-api/BD

-- /Documents/Base de Datos/Proyecto/todo-api/BD/todo.sql