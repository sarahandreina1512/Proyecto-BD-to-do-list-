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
    tarea_padre_id INT,

    CONSTRAINT fk_usuario_creador
        FOREIGN KEY (usuario_creador_id)
        REFERENCES usuario(id),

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

-- TABLA N:N CATEGORIA - TAREA
CREATE TABLE tarea_categoria (
    categoria_id INT,
    tarea_id INT,

    PRIMARY KEY (categoria_id, tarea_id),

    CONSTRAINT fk_categoria_asignada
        FOREIGN KEY (categoria_id)
        REFERENCES categoria(id)
        ON DELETE CASCADE,
    
    CONSTRAINT fk_tarea_asignada
        FOREIGN KEY (tarea_id)
        REFERENCES tarea(id)
        ON DELETE CASCADE
);