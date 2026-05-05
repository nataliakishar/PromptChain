import { z } from 'zod'

/**
 * Schema de validação para inputs de prompt
 * Garante que o prompt atenda aos requisitos mínimos antes de processamento
 */
export const PromptInputSchema = z.object({
  content: z.string()
    .min(10, 'Prompt deve ter no mínimo 10 caracteres')
    .max(10000, 'Prompt deve ter no máximo 10.000 caracteres')
    .trim()
    .refine(
      (val) => val.length > 0,
      'Prompt não pode ser apenas espaços em branco'
    )
})

/**
 * Schema para endereços Ethereum (formato 0x + 40 caracteres hex)
 */
export const EthereumAddressSchema = z.string()
  .regex(/^0x[a-fA-F0-9]{40}$/, 'Endereço Ethereum inválido')

/**
 * Schema para hashes de transação (formato 0x + 64 caracteres hex)
 */
export const TransactionHashSchema = z.string()
  .regex(/^0x[a-fA-F0-9]{64}$/, 'Hash de transação inválido')

/**
 * Schema para hashes blockchain (keccak256)
 */
export const BlockchainHashSchema = z.string()
  .regex(/^0x[a-fA-F0-9]{64}$/, 'Hash blockchain inválido')

/**
 * Schema para número de bloco
 */
export const BlockNumberSchema = z.number()
  .int()
  .positive('Número de bloco deve ser positivo')

/**
 * Schema para timestamp (Unix timestamp em milissegundos)
 */
export const TimestampSchema = z.number()
  .int()
  .positive('Timestamp deve ser positivo')

// Type inference para uso no TypeScript
export type PromptInput = z.infer<typeof PromptInputSchema>
export type EthereumAddress = z.infer<typeof EthereumAddressSchema>
export type TransactionHash = z.infer<typeof TransactionHashSchema>
export type BlockchainHash = z.infer<typeof BlockchainHashSchema>
