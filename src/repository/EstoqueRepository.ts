export interface EstoqueRepositorio {
    adicionarProdutoAoEstoque(produtoId: string, quantidade: number): Promise<void>;
    removerProdutoDoEstoque(produtoId: string, quantidade: number): Promise<void>;
    obterQuantidadeEmEstoque(produtoId: string): Promise<number>;
}

export class EstoqueRepositorio {
    private estoque: Map<string, number>;

    constructor() {
        this.estoque = new Map<string, number>();
    }

    listar(): Array<{ produtoId: number; quantidade: number }> {
        return Array.from(this.estoque.entries()).map(([produtoId, quantidade]) => ({
            produtoId: Number(produtoId),
            quantidade,
        }));
    }

    adicionar(produtoId: number, quantidade: number) {
        const atual = this.estoque.get(String(produtoId)) || 0;
        const novo = atual + quantidade;
        this.estoque.set(String(produtoId), novo);
        return { produtoId, quantidade: novo };
    }

    atualizar(produtoId: number, quantidade: number) {
        this.estoque.set(String(produtoId), quantidade);
        return { produtoId, quantidade };
    }

    remover(produtoId: number) {
        this.estoque.delete(String(produtoId));
    }

    async adicionarProdutoAoEstoque(produtoId: string, quantidade: number): Promise<void> {
        const quantidadeAtual = this.estoque.get(produtoId) || 0;
        this.estoque.set(produtoId, quantidadeAtual + quantidade);
    }

    async removerProdutoDoEstoque(produtoId: string, quantidade: number): Promise<void> {
        const quantidadeAtual = this.estoque.get(produtoId) || 0;
        if (quantidadeAtual < quantidade) {
            throw new Error(`Quantidade insuficiente em estoque para o produto ${produtoId}`);
        }
        this.estoque.set(produtoId, quantidadeAtual - quantidade);
    }

    async obterQuantidadeEmEstoque(produtoId: string): Promise<number> {
        return this.estoque.get(produtoId) || 0;
    }
}
