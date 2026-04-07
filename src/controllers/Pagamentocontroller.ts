import {app} from '../server';
import { PagamentoRepositorio } from '../repository/PagamentoRepository';
export function PagamentoController() {
    const pagamentoRepositorio = new PagamentoRepositorio();

    app.get("/pagamentos", (req, res) => {
        const { status } = req.query;
        let pagamentos = pagamentoRepositorio.listar();

        if (status) {
            pagamentos = pagamentos.filter(p => p.status_transacao.toLowerCase() === (status as string).toLowerCase());
        }
        res.json(pagamentos);

    });

    app.get("/pagamentos/:id", (req, res) => {
        const id = parseInt(req.params.id);
        const pagamento = pagamentoRepositorio.buscarPorId(id);
        if (!pagamento) {
            return res.status(404).json({ error: 'Pagamento não encontrado' });
        }
        res.json(pagamento);
    });

    app.post("/pagamentos", (req, res) => {
        try {
            const { item_pedido_id, metodo_id, valor_pago, status_transacao } = req.body;

            if (!item_pedido_id) throw new Error("ID do item do pedido é obrigatório");
            if (!metodo_id) throw new Error("ID do método de pagamento é obrigatório");
            if (valor_pago <= 0) throw new Error("Valor pago deve ser maior que zero");
            if (!status_transacao) throw new Error("Status da transação é obrigatório");

            const pagamento = pagamentoRepositorio.salvar({ id_pedido: item_pedido_id, id_metodo_pagamento: metodo_id, valor_pago, data_hora: new Date(), status_transacao });
            res.status(201).json(pagamento);
        } catch (error) {
            res.status(400).json({ error: (error as Error).message });
        }
    });

    app.put("/pagamentos/:id", (req, res) => {
        try {
            const id = parseInt(req.params.id);
            const { status_transacao, valor_pago } = req.body;

            const existe = pagamentoRepositorio.buscarPorId(id);
            if (!existe) {
                return res.status(404).json({ error: 'Pagamento não encontrado' });
            }

            const pagamento = pagamentoRepositorio.atualizar(id, { status_transacao, valor_pago });
            res.json(pagamento);
        } catch (error) {
            const mensagem = error instanceof Error ? error.message : 'Erro ao atualizar pagamento';
            res.status(400).json({ error: mensagem });
        }
    });

    app.delete("/pagamentos/:id", (req, res) => {
        const id = parseInt(req.params.id);
        const deletedo = pagamentoRepositorio.deletar(id);
        if (!deletedo) {

            return res.status(404).json({ error: 'Pagamento não encontrado' });
        }
        res.json({ message: 'Pagamento deletado com sucesso' });
    });
}
