export interface Produto {
    id: number,
    nome: string,
    preco: number,
    estoque: number,
    descricao?: string,
}

export type ProdutoNovo = Omit<Produto, "id">;

export type ProdutoParcial = Partial<Produto>;



export type CampoOrdenacao = 'nome' | 'preco' | 'estoque';
export type Direcao = 'asc' | 'desc';

export interface FiltrosProduto {
    busca?: string;
    precoMin?: number;
    precoMax?: number;
    ordem?: CampoOrdenacao;
    emEstoque?: boolean;
    direcao: Direcao;
    pagina: number;
    limite: number;
}

export interface Pagina<T> {
    dados: T[];
    total: number;
    pagina: number;
    limite: number;

}

export interface Estatisticas{
    total:number,
    valorEmEstoque:number,
}
/* Interface não tem função porque ela não é código que roda. É só um contrato de tipos: diz ao TypeScript (e a você) qual é o formato dos dados. 
Ela desaparece na compilação e não existe em tempo de execução. A função que faz o trabalho fica em outro lugar (repository/service), e a interface descreve o que entra e sai dela. */

/* ==== CHAMO ASSIM ====
 async function listar(filtros: FiltrosProduto): Promise<Pagina<Produto>> {
  aqui usa filtros.busca, filtros.pagina, etc.
} 
  */