# Diagrama de relaciones

```mermaid
erDiagram
    CLIENTE ||--o{ ORDEN : "trae"
    TECNICO ||--o{ ORDEN : "repara"

    USER {
        string nombre
        string correo
        string password
        string rol
    }
    CLIENTE {
        string nombre
        string telefono
        string correo
    }
    TECNICO {
        string nombre
        string especialidad
        boolean activo
    }
    ORDEN {
        string folio
        string marca
        string modelo
        string falla
        string estado
        number costoManoObra
        number costoRefacciones
        date fechaIngreso
        ObjectId cliente
        ObjectId tecnico
    }
```