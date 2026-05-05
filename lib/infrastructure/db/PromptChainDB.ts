import Dexie, { Table } from 'dexie'
import type { PromptRecord, PromptStatus } from '@/lib/domain/entities/PromptRecord'

/**
 * Database IndexedDB para persistência local de prompts
 * Usa Dexie.js para simplificar a API do IndexedDB
 */
export class PromptChainDB extends Dexie {
  prompts!: Table<PromptRecord, string>

  constructor() {
    super('PromptChainDB')
    
    // Define schema version 1
    this.version(1).stores({
      prompts: 'hash, author, timestamp, status, txHash, createdAt'
    })
  }
}

// Singleton instance
export const db = new PromptChainDB()

/**
 * Helper functions para operações comuns no banco
 * Encapsula lógica de acesso ao IndexedDB
 */
export const dbHelpers = {
  /**
   * Adiciona um novo prompt ao banco
   */
  async addPrompt(record: PromptRecord): Promise<string> {
    try {
      return await db.prompts.add(record)
    } catch (error) {
      console.error('Erro ao adicionar prompt:', error)
      throw new Error('Falha ao salvar prompt localmente')
    }
  },

  /**
   * Busca um prompt pelo hash
   */
  async getPromptByHash(hash: string): Promise<PromptRecord | undefined> {
    return await db.prompts.get(hash)
  },

  /**
   * Atualiza o status de um prompt
   */
  async updatePromptStatus(
    hash: string, 
    status: PromptStatus, 
    updates: Partial<PromptRecord> = {}
  ): Promise<number> {
    return await db.prompts.update(hash, { 
      status, 
      ...updates,
      updatedAt: Date.now()
    })
  },

  /**
   * Busca prompts recentes ordenados por data
   */
  async getRecentPrompts(limit = 10): Promise<PromptRecord[]> {
    return await db.prompts
      .orderBy('timestamp')
      .reverse()
      .limit(limit)
      .toArray()
  },

  /**
   * Busca prompts pendentes (para retry)
   */
  async getPendingPrompts(): Promise<PromptRecord[]> {
    return await db.prompts
      .where('status')
      .equals('pending')
      .toArray()
  },

  /**
   * Busca prompts por autor
   */
  async getPromptsByAuthor(author: string, limit = 20): Promise<PromptRecord[]> {
    return await db.prompts
      .where('author')
      .equals(author.toLowerCase())
      .reverse()
      .limit(limit)
      .toArray()
  },

  /**
   * Conta total de prompts registrados
   */
  async getTotalPromptsCount(): Promise<number> {
    return await db.prompts.count()
  },

  /**
   * Deleta prompts antigos (garbage collection)
   */
  async deleteOldPrompts(daysOld = 90): Promise<number> {
    const cutoffDate = Date.now() - (daysOld * 24 * 60 * 60 * 1000)
    return await db.prompts
      .where('createdAt')
      .below(cutoffDate)
      .delete()
  },

  /**
   * Limpa todos os dados (use com cuidado!)
   */
  async clearAll(): Promise<void> {
    await db.prompts.clear()
  }
}
