import { app } from '../server';
import { Request, Response } from 'express';
import { EstoqueRepositorio } from '../repository/EstoqueRepository';
import { ProdutoRepository } from '../repository/ProdutoRepository';

export function EstoqueController() {
    const estoqueRepository = new EstoqueRepositorio();
    const produtoRepository = new ProdutoRepository();  

    app.get('/estoque', async (req: Request, res: Response) => {
        res.json(estoqueRepository.listar());
    });

    app.post('/estoque', async (req: Request, res: Response) => {
        const { produtoId, quantidade } = req.body;
        const produto = produtoRepository.buscarPorId(produtoId);
        if (!produto) {
            return res.status(404).json({ error: 'Produto não encontrado' });
        }
        const estoque = estoqueRepository.adicionar(produtoId, quantidade);
        res.status(201).json(estoque);
    });

    app.put('/estoque/:produtoId', async (req: Request, res: Response) => {
        const { produtoId } = req.params;
        const { quantidade } = req.body;
        const produto = produtoRepository.buscarPorId(Number(produtoId));
        if (!produto) {
            return res.status(404).json({ error: 'Produto não encontrado' });
        }   
        const estoqueAtualizado = estoqueRepository.atualizar(Number(produtoId), quantidade);
        res.json(estoqueAtualizado);
    });

    app.delete('/estoque/:produtoId', async (req: Request, res: Response) => {
        const { produtoId } = req.params;
        const produto = produtoRepository.buscarPorId(Number(produtoId));
        if (!produto) {
            return res.status(404).json({ error: 'Produto não encontrado' });
        }
        estoqueRepository.remover(Number(produtoId));
        res.status(204).send();
    });
}

