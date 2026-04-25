// importante al trabajar con nuestros archivos debemos añadir al final .js requerido para ESM
import NoteEntity from "../../domain/entities/note.entity.js";
import authService from '../../infrastructure/security/hash.service.js'; // O el archivo que creaste

export default class NoteService {
    constructor(noteRepository, mailService) {
        this.noteRepository = noteRepository;
        this.mailService = mailService;
    }

    async createNote(data) {
        if (!data.title || !data.content) { throw new Error("Title and content are required"); }

        const note = new NoteEntity(data);
        return await this.noteRepository.save(note);
    }

    async getNotesByUserId(userId){
        return await this.noteRepository.findByUserId(userId);
    }

    async updateNote(id, data) {
        const note = await this.noteRepository.update(id, data);
        if (!note) throw new Error("Note not found");
        return note;
    }

    async deleteNote(id) {
        const note = await this.noteRepository.delete(id);
        if (!note) throw new Error("Note not found");
        return { message: "Note deleted successfully" };
    }

    async shareNoteByEmail(noteId, targetEmail, currentUserId) {
        const note = await this.noteRepository.findById(noteId);
        if (!note) throw new Error("Note not found");
        
        // RESTRICCIÓN: Solo el dueño puede compartirla
        if (note.userId !== currentUserId) {
            throw new Error("Unauthorized: You can only share your own notes");
        }

        return await this.mailService.sendNoteEmail(targetEmail, note);
    }

    public class NoteService {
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