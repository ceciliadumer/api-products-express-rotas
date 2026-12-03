import { prisma } from "../config/banco";
import { Produto as ProdutoBanco } from '../generated/prisma/client';
import { FiltrosProduto, Pagina, Produto, ProdutoNovo, ProdutoParcial } from "../tipos/produto";

// Mapeia o registro do banco para o tipo da aplicação (Aula 16)
function paraProduto(registro: ProdutoBanco): Produto {
  return {
    id: registro.id,
    nome: registro.nome,
    preco: Number(registro.preco),
    estoque: registro.estoque,
    descricao: registro.descricao ?? undefined,
  };
}

export async function listar(): Promise<Produto[]> {
  const registros = await prisma.produto.findMany({ orderBy: { id: 'asc' } });
  return registros.map(paraProduto);
}

export async function buscar(id: number): Promise<Produto | undefined> {
  const registro = await prisma.produto.findUnique({ where: { id } });
  return registro ? paraProduto(registro) : undefined;
}

export async function buscarPorNome(nome: string): Promise<Produto | undefined> {
  const registro = await prisma.produto.findFirst({ where: { nome } });
  return registro ? paraProduto(registro) : undefined;
}


export async function criar(dados: ProdutoNovo): Promise<Produto> {
  const registro = await prisma.produto.create({
    data: {
      nome: dados.nome,
      preco: dados.preco,
      estoque: dados.estoque,
      descricao: dados.descricao,
    },
  });
  return paraProduto(registro);
}

export async function substituir(id: number, dados: ProdutoNovo): Promise<Produto | undefined> {
  if (!(await buscar(id))) {
    return undefined;
  }

  const registro = await prisma.produto.update({
    where: { id },
    data: {
      nome: dados.nome,
      preco: dados.preco,
      estoque: dados.estoque,
      descricao: dados.descricao ?? null, // PUT: o que não veio é apagado
    },
  });
  return paraProduto(registro);
}

export async function atualizar(id: number, dados: ProdutoParcial): Promise<Produto | undefined> {
  if (!(await buscar(id))) {
    return undefined;
  }

  const registro = await prisma.produto.update({
    where: { id },
    data: {
      nome: dados.nome,
      preco: dados.preco,
      estoque: dados.estoque,
      descricao: dados.descricao, // PATCH: undefined não altera a coluna
    },
  });

  return paraProduto(registro);
}

export async function remover(id: number): Promise<boolean> {
  const resultado = await prisma.produto.deleteMany({ where: { id } });
  return resultado.count > 0;
}

export async function pesquisar(filtros: FiltrosProduto): Promise<Pagina<Produto>> {
  const where = {
    nome: filtros.busca ? { contains: filtros.busca } : undefined,
    preco: { gte: filtros.precoMin, lte: filtros.precoMax },
  };
  const [registros, total] = await Promise.all([
    prisma.produto.findMany({
      where,
      orderBy: filtros.ordem ? { [filtros.ordem]: filtros.direcao } : { id: 'asc' },
      skip: (filtros.pagina - 1) * filtros.limite,
      take: filtros.limite,
    }),
    prisma.produto.count({ where }),
  ]);
  return {
    dados: registros.map(paraProduto),
    total,
    pagina: filtros.pagina,
    limite: filtros.limite,
  };
}
