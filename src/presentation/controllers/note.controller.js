export default class NoteController {
    constructor(noteService) {
        this.noteService = noteService;
    }

    createNote = async (req, res) => {
        const data = req.body;
        if (req.file) data.imageUrl = '/uploads/' + req.file.filename;
        data.userId = req.user.id; 
        try {
            const note = await this.noteService.createNote(data);
            res.status(201).json(note); // 201 Created
        } catch (error) {
            res.status(400).json({ error: error.message });
        }
    }

    getNotesByUserId = async (req, res) => {
        const userId = req.user.id;
        try {
            const notes = await this.noteService.getNotesByUserId(userId);
            res.status(200).json(notes); // 200 OK
        } catch (error) {
            res.status(404).json({ error: error.message });
        }
    }

    updateNote = async (req, res) => {
        const { id } = req.params;
        const data = req.body;
        if (req.file) data.imageUrl = '/uploads/' + req.file.filename;
        
        try {
            const note = await this.noteService.updateNote(id, data);
            res.status(200).json(note);
        } catch (error) {
            res.status(404).json({ error: error.message });
        }
    }

    deleteNote = async (req, res) => {
        const { id } = req.params;
        try {
            const result = await this.noteService.deleteNote(id);
            res.status(200).json(result);
        } catch (error) {
            res.status(404).json({ error: error.message });
        }
    }

    shareNote = async (req, res) => {
        const { id } = req.params;
        const { email } = req.body;
        const currentUserId = req.user.id;

        if (!email) return res.status(400).json({ error: "Target email is required" });

        try {
            const result = await this.noteService.shareNoteByEmail(id, email, currentUserId);
            res.status(200).json(result);
        } catch (error) {
            res.status(400).json({ error: error.message });
        }
    }

const authService = require('../../infrastructure/security/hash.service'); // O el archivo que creaste

class NoteService {
  constructor(noteRepository) {
    this.noteRepository = noteRepository;
  }

  // --- MÉTODO UPDATE MODIFICADO ---
async updateNote(noteId, updatedData, authenticatedUser) {
    // 1. Recuperar la nota existente para verificar el propietario
    const existingNote = await this.noteRepository.findById(noteId);

    if (!existingNote) {
        throw new Error('Nota no encontrada');
    }

    // 2. APLICAR LA VALIDACIÓN
    if (!authService.isOwner(authenticatedUser, existingNote)) {
        throw new Error('No tienes permiso para actualizar esta nota');
      // En producción, es mejor lanzar un error específico (ej. ForbiddenError)
    }

    // 3. Si está autorizado, proceder con la actualización
    return await this.noteRepository.update(noteId, updatedData);
}

  // --- MÉTODO DELETE MODIFICADO ---
async deleteNote(noteId, authenticatedUser) {
    // 1. Recuperar la nota existente
    const existingNote = await this.noteRepository.findById(noteId);

    if (!existingNote) {
        throw new Error('Nota no encontrada');
    }

    // 2. APLICAR LA VALIDACIÓN
    if (!authService.isOwner(authenticatedUser, existingNote)) {
        throw new Error('No tienes permiso para eliminar esta nota');
    }

    // 3. Si está autorizado, proceder con la eliminación
    return await this.noteRepository.delete(noteId);
}

}

module.exports = NoteService;