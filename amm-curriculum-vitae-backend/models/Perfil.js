const { Schema, model } = require('mongoose');

const toJSON = require('./plugins/toJSON');
const { localizado } = require('./plugins/localizado');

const TEMAS = ['aqua', 'autumn', 'spring', 'serious'];

const PerfilSchema = Schema({
  nombre: {
    type: String,
    required: true,
    trim: true,
  },
  apellidos: {
    type: String,
    required: true,
    trim: true,
  },
  email: {
    type: String,
    required: true,
    trim: true,
    unique: true,
  },
  telefono: {
    type: String,
    required: true,
    trim: true,
  },
  direccion: localizado({ required: true }),
  descripcion: localizado({ required: true }),
  foto: {
    type: String,
    trim: true,
  },
  webURL: {
    type: String,
    trim: true,
    match: /^https?:\/\//i,
  },
  linkedinURL: {
    type: String,
    trim: true,
    match: /^https?:\/\//i,
  },
  githubURL: {
    type: String,
    trim: true,
    match: /^https?:\/\//i,
  },
  disponibilidad: localizado(),
  tema: {
    type: String,
    enum: TEMAS,
    default: 'aqua',
  },
  idiomas: {
    type: [
      new Schema(
        {
          idioma: localizado({ required: true }),
          nivel: localizado({ required: true }),
        },
        { _id: false },
      ),
    ],
    default: [],
  },
});

PerfilSchema.plugin(toJSON);

module.exports = model('Perfil', PerfilSchema);
