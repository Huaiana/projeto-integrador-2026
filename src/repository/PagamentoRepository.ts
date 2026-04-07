import { Pagamento } from "../models/pagamento";
import { Pedido } from "../models/pedido";

export interface Metodo_pagamento {
    id?: number;
    pedidoId: number;
    metodo: string;
    valor: number;
    data_hora: Date;
    status_transacao: string;
}

export class PagamentoRepositorio {
    private pagamentos: Metodo_pagamento[] = [];

    listar(): Metodo_pagamento[] {
        return this.pagamentos;
    }

    buscarPorId(id: number): Pagamento| undefined {
        return this.pagamentos.find(pagamento => pagamento.id === id);
    }

    buscarPorPedido(pedidoId: number): Pagamento[]
        {
            return this.pagamentos.filter(pagamento => pagamento.pedidoId === pedidoId);
        }

        salvar(dados: Pagamento): Pagamento {
            const novoPagamento = {
                ...dados,
                id: this.proximoId++,
                data_pagamento: new Date().toISOString()
            };
            this.pagamentos.push(novoPagamento);
            return novoPagamento;
        }   

        atualizar(id: number, dados: Partial<Pagamento>): Pagamento | null {
            const index = this.pagamentos.findIndex(pagamento => pagamento.id === id);
            if (index === -1) {
                return null;
            }   

            this.pagamentos[index] = { ...this.pagamentos[index], ...dados };
            return this.pagamentos[index];
        }   

        deletar(id: number): boolean {
            const index = this.pagamentos.findIndex(pagamento => pagamento.id === id);
            if (index === -1) {
                return false;
            }

            this.pagamentos.splice(index, 1);
            return true;
        }   
}
