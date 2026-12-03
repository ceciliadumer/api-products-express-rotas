import { ErroNegocio } from '../erros/erro-negocio';
import * as repositorio from '../repositorios/produtos.repositorio';
import {
    Estatisticas, FiltrosProduto, Pagina, Produto, ProdutoNovo, ProdutoParcial,
} from '../tipos/produto';


// ---------- Regras auxiliares (não exportadas) ----------
function garantirEncontrado(produto: Produto | undefined): Produto {
    if (!produto) {
        throw new ErroNegocio('nao-encontrado', 'Produto não encontrado');
    }
    return produto;
}
function validarPreco(preco: number | undefined): void {
    if (preco === undefined || preco <= 0) {
        throw new ErroNegocio('regra-violada', 'O preço deve ser maior que zero');
    }
}
async function garantirNomeDisponivel(nome: string | undefined, idAtual?: number): Promise<void> {
    if (nome === undefined) {
        return;
    }
    const existente = await repositorio.buscarPorNome(nome);
    if (existente && existente.id !== idAtual) {
        throw new ErroNegocio('conflito', `Já existe um produto com o nome "${nome}"`);
    }
}

// ---------- Operações ----------
export function pesquisar(filtros: FiltrosProduto): Promise<Pagina<Produto>> {
    return repositorio.pesquisar(filtros);
}
export async function buscar(id: number): Promise<Produto> {
    return garantirEncontrado(await repositorio.buscar(id));
}
export async function criar(dados: ProdutoNovo): Promise<Produto> {
    validarPreco(dados.preco);
    await garantirNomeDisponivel(dados.nome);
    return repositorio.criar({ ...dados, estoque: dados.estoque ?? 0 });
}
export async function substituir(id: number, dados: ProdutoNovo): Promise<Produto> {
    await buscar(id);
    validarPreco(dados.preco);
    await garantirNomeDisponivel(dados.nome, id);
    return garantirEncontrado(
        await repositorio.substituir(id, { ...dados, estoque: dados.estoque ?? 0 })
    );
}
export async function atualizar(id: number, dados: ProdutoParcial): Promise<Produto> {
    await buscar(id);
    validarPreco(dados.preco);
    await garantirNomeDisponivel(dados.nome, id);
    return garantirEncontrado(await repositorio.atualizar(id, dados));
}

export async function remover(id: number): Promise<void> {
    const produto = await buscar(id);
    if (produto.estoque > 0) {
        throw new ErroNegocio('conflito',
            'Produto com estoque não pode ser removido. Zere o estoque antes.');
    }
    await repositorio.remover(id);
}
export async function estatisticas(): Promise<Estatisticas> {
    const produtos = await repositorio.listar();
    return {
        total: produtos.length,
        valorEmEstoque: produtos.reduce(
            (total, produto) => total + produto.preco * produto.estoque, 0),
    };
}
/* A ordem das verificações importa: primeiro existe? (404), depois as regras (422, 409).
Alterar um produto inexistente responde 404, mesmo que o nome esteja repetido. */