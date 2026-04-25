import bcrypt from "bcryptjs";
import { isOwner, isAdminOrOwner } from './authorization.service.js'; // Asegúrate de que la ruta sea correcta

export default class HashService {
     static async hash(text){ return await bcrypt.hash(text, 10); }
     static async compare(text, hash){ return await bcrypt.compare(text, hash); }

const isOwner = (user, resource) => {
     if (!user || !resource) return false;

  // Asumimos que el usuario tiene 'id' y la nota tiene 'ownerId'
  // Ajusta estos nombres de campo según tu modelo de base de datos.
     return user.id === resource.ownerId;
};

// Si eres un administrador, podrías tener una regla extra:
const isAdminOrOwner = (user, resource) => {
     if (!user) return false;
          if (user.role === 'admin') return true; // Si tienes roles
          return isOwner(user, resource);
};

// Exporta las funciones
module.exports = {

     isOwner,
     isAdminOrOwner
};
     
}