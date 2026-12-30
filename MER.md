# Modelo Entidad-Relación

```mermaid
erDiagram
    %% Fechas almacenadas como integer (epoch en milisegundos)
    %% Inventarios incluye su checklist Sí/No con columnas *_obs

    EMPRESAS {
        integer id PK
        varchar nombre UK
        text direccion
        boolean eliminado
    }

    CHOFERES {
        integer id PK
        varchar nombre
        varchar apellido
        varchar cedula UK
        boolean eliminado
    }

    VEHICULOS {
        integer id PK
        varchar marca
        varchar modelo
        varchar placa UK
        varchar tipo
        boolean eliminado
        boolean privado
    }

    PUNTOS {
        integer id PK
        varchar nombre
        boolean eliminado
    }

    RECORRIDOS {
        integer id PK
        varchar nombre UK
    }

    TITULO_VIAJE {
        integer id PK
        varchar nombre UK
        boolean eliminado
    }

    TITULO_SERVICIO {
        integer id PK
        varchar nombre UK
        boolean eliminado
    }

    TITULO_GASTO {
        integer id PK
        varchar nombre UK
    }

    TITULO_IMPUESTO {
        integer id PK
        varchar nombre UK
    }

    TASAS {
        integer id PK
        real valor
        integer fecha
        varchar origen
    }

    VIAJES {
        integer id PK
        integer chofer_id FK
        integer empresa_id FK
        integer vehiculo_id FK
        integer titulo_viaje_id FK
        integer punto_salida_id FK
        integer punto_llegada_id FK
        date fecha_inicio
        date fecha_fin
        varchar carga
        varchar recorrido
        numeric monto_viaje
        numeric combustible
        numeric viaticos
        numeric peajes
        real caleta
        real litros
        real precio_litro_gasoil
        numeric pago_chofer
        real pago_chofer_porcentaje
        numeric tasa
        numeric total_bs
        numeric total_usd
        varchar ref_combustible
        varchar ref_viaticos
        varchar ref_peajes
        varchar ref_pago_chofer
    }

    GASTOS {
        integer id PK
        integer viaje_id FK
        numeric monto
        varchar descripcion
    }

    SERVICIOS_ESPECIALES {
        integer id PK
        integer titulo_servicio_id FK
        integer vehiculo_id FK
        integer chofer_id FK
        integer fecha
        real tasa
        real pago_contratado_usd
        real pago_chofer_bs
        real pago_chofer_porcentaje
        real litros
        real precio_litro_gasoil
        real gasto_combustible_bs
        real peajes_bs
        real caleta
        real pago_viajes_usd
        real total_bs_gastos
        real total_usd_gastos
        real total_menos_gastos
    }

    SERVICIOS {
        integer id PK
        integer empresa_id FK
        integer fecha
        varchar descripcion
        real monto_usd
        real tasa
    }

    GASTOS_SERVICIO {
        integer id PK
        integer servicio_id FK
        real monto
        varchar descripcion
    }

    ABONOS {
        integer id PK
        integer empresa_id FK
        integer fecha
        varchar referencia
        real monto_usd
    }

    INGRESOS {
        integer id PK
        integer empresa_id FK
        integer fecha
        varchar condiciones_pago
        varchar descripcion
        real cantidad
        real tasa
        integer factura_num UK
        real iva
        real monto_divisa
        real monto_bs
    }

    GASTOS_VARIOS {
        integer id PK
        integer titulo_gasto_id FK
        integer fecha
        varchar numero
        varchar motivo
        real monto_usd
        real monto_bs
        real tasa
        real porcentaje_db
        varchar referencia
    }

    GASTOS_IMPUESTOS {
        integer id PK
        integer titulo_impuesto_id FK
        integer fecha
        varchar numero
        varchar motivo
        real monto_usd
        real monto_bs
        real tasa
        real porcentaje_db
        varchar referencia
    }

    GASTOS_GASOIL {
        integer id PK
        integer vehiculo_id FK
        integer fecha
        varchar estacion
        real litros
        real precio_litro
        real monto_usd
        real monto_bs
        real tasa
        varchar referencia
    }

    GASOIL_ESTACIONARIO {
        integer id PK
        integer vehiculo_id FK
        integer fecha
        real litros
        varchar referencia
        varchar motivo
    }

    ETIQUETAS_MANTENIMIENTO {
        integer id PK
        integer vehiculo_id FK
        integer fecha
        real kilometraje
        real proximo_km
        varchar aceite_marca
        real filtro_aceite
        real filtro_aire
        real filtro_gasoil
    }

    INVENTARIOS {
        integer id PK
        integer vehiculo_id FK
        integer fecha
        real kilometraje
        integer cauchos_pct
        varchar cauchos_obs
        integer bateria_pct
        varchar bateria_obs
        integer luces_pct
        varchar luces_obs
        integer aire_pct
        varchar aire_obs
        boolean gato
        varchar gato_obs
        boolean triangulo
        varchar triangulo_obs
        boolean papeles
        varchar papeles_obs
        boolean lona
        varchar lona_obs
        boolean extintor
        varchar extintor_obs
        integer aceite_fecha
        varchar aceite_obs
        integer filtro_fecha
        varchar filtro_obs
        boolean cinta_amarre
        varchar cinta_amarre_obs
        boolean caucho_repuesto
        varchar caucho_repuesto_obs
        boolean palanca_rueda
        varchar palanca_rueda_obs
        boolean luces_laterales
        varchar luces_laterales_obs
        boolean reproductor
        varchar reproductor_obs
        boolean luces_internas
        varchar luces_internas_obs
        boolean manillas
        varchar manillas_obs
        boolean elevavidrios
        varchar elevavidrios_obs
        boolean retrovisor
        varchar retrovisor_obs
        boolean caja_herramientas
        varchar caja_herramientas_obs
        boolean luces_direccionales
        varchar luces_direccionales_obs
        boolean faros
        varchar faros_obs
        boolean luces_traseras
        varchar luces_traseras_obs
        boolean trampa_agua
        varchar trampa_agua_obs
        varchar observaciones
    }

    INVENTARIO_CAMPOS {
        integer id PK
        integer inventario_id FK
        varchar titulo
        varchar descripcion
        integer orden
    }

    EMPRESAS |o--o{ ABONOS : "empresa_id"
    EMPRESAS |o--o{ INGRESOS : "empresa_id"
    EMPRESAS |o--o{ SERVICIOS : "empresa_id"
    EMPRESAS |o--o{ VIAJES : "empresa_id"

    CHOFERES ||--o{ VIAJES : "chofer_id"
    CHOFERES ||--o{ SERVICIOS_ESPECIALES : "chofer_id"

    VEHICULOS |o--o{ VIAJES : "vehiculo_id"
    VEHICULOS |o--o{ GASTOS_GASOIL : "vehiculo_id"
    VEHICULOS ||--o{ GASOIL_ESTACIONARIO : "vehiculo_id"
    VEHICULOS ||--o{ INVENTARIOS : "vehiculo_id"
    VEHICULOS ||--o{ ETIQUETAS_MANTENIMIENTO : "vehiculo_id"
    VEHICULOS ||--o{ SERVICIOS_ESPECIALES : "vehiculo_id"

    TITULO_VIAJE |o--o{ VIAJES : "titulo_viaje_id"
    PUNTOS |o--o{ VIAJES : "punto_salida_id"
    PUNTOS |o--o{ VIAJES : "punto_llegada_id"

    VIAJES ||--o{ GASTOS : "viaje_id"

    TITULO_SERVICIO ||--o{ SERVICIOS_ESPECIALES : "titulo_servicio_id"
    SERVICIOS |o--o{ GASTOS_SERVICIO : "servicio_id"
    TITULO_GASTO ||--o{ GASTOS_VARIOS : "titulo_gasto_id"
    TITULO_IMPUESTO ||--o{ GASTOS_IMPUESTOS : "titulo_impuesto_id"

    INVENTARIOS ||--o{ INVENTARIO_CAMPOS : "inventario_id"
```

`TASAS` y `RECORRIDOS` no tienen relaciones FK con otras tablas. `RECORRIDOS.nombre` se enlaza por texto con `VIAJES.recorrido`.
