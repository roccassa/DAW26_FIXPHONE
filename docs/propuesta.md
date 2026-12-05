# Propuesta: FixPhone

## Propósito
FixPhone es una aplicación web para controlar las reparaciones de celulares de un taller 
nos permite registrar a los clientes, los equipos que dejan, el técnico que los repara y el estado de cada reparación 
"recibido, diagnóstico, reparación, listo y entregado"

## Problema que resuelve
En muchos talleres las órdenes se llevan en libretas o notas sueltas y eso genera
pérdida de información y dificulta saber en qué estado va cada equipo
FixPhone centraliza esa información en un solo sistema

## Usuarios
Personal del taller administrador y recepción, que inicia sesión para registrar
y consultar órdenes

## Tecnologías
- Frontend: React (Vite) + React Router
- Backend: Node.js + Express
- Base de datos: MongoDB Atlas con Mongoose

## Colecciones
| Colección | Descripción | Campos principales |
|---|---|---|
| User | Personal que inicia sesión | nombre, correo, password, rol |
| Cliente | Quien trae su celular | nombre, telefono, correo |
| Tecnico | Empleado que repara | nombre, especialidad, activo |
| Orden (principal) | Reparación de un equipo | folio, marca, modelo, falla, estado, costoManoObra, costoRefacciones, fechaIngreso, cliente, tecnico |

## Relaciones
- Una orden pertenece a un cliente (Orden → Cliente, por ObjectId)
- Una orden es atendida por un técnico (Orden → Tecnico, por ObjectId)
- Un cliente y un técnico pueden tener muchas órdenes
- User no se relaciona con las demás colecciones

## Acción propia del negocio
Cambiar el estado de la orden siguiendo el flujo
recibido → diagnóstico → reparación → listo → entregado, y calcular el total
(mano de obra + refacciones)