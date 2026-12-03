import { type Request, type Response } from "express";
import * as servico from "../services/produtos.service";
import { FiltrosProduto } from "../tipos/produto";
import { HttpStatus } from "../tipos/http";
import {
  ehProdutoNovo,
  ehProdutoParcial,
  lerId,
  ehCampoOrdenacao,
  lerInteiro,
  lerNumero,
  lerTexto,
  ehBoolean,
} from "../validacao/produto.validacao";
import { ErroHttp } from "../erros/erro-http";

type RequisicaoComId = Request<{ id: string }>;

export function obterId(req: RequisicaoComId): number {
  const id = lerId(req.params.id);

  if (id === undefined) {
    throw new ErroHttp(HttpStatus.badRequest, "id inválido");
  }
  return id;
}

export function obterFiltros(query: Request["query"]): FiltrosProduto {
  const pagina = lerInteiro(query.pagina, 1);
  const limite = lerInteiro(query.limite, 10);
  const precoMin = lerNumero(query.precoMin);
  const precoMax = lerNumero(query.precoMax);
  const ordem = lerTexto(query.ordem);
  const direcao = lerTexto(query.direcao) ?? "asc";
  const emEstoque = ehBoolean(query.emEstoque);

  if (pagina === undefined || limite === undefined || limite > 100) {
    throw new ErroHttp(
      HttpStatus.badRequest,
      "pagina e limite devem ser inteiros positivos (limite máximo: 100)"
    );
  }
  if (Number.isNaN(precoMin) || Number.isNaN(precoMax)) {
    throw new ErroHttp(HttpStatus.badRequest, "precoMin e precoMax devem ser números");
  }
  if (ordem !== undefined && !ehCampoOrdenacao(ordem)) {
    throw new ErroHttp(HttpStatus.badRequest, "ordem deve ser nome, preco ou estoque");
  }
  if (direcao !== "asc" && direcao !== "desc") {
    throw new ErroHttp(HttpStatus.badRequest, "direcao deve ser asc ou desc");
  }
  if (emEstoque !== undefined && typeof emEstoque !== "boolean") {
    throw new ErroHttp(HttpStatus.badRequest, "emEstoque deve ser boolean");
  }

  return {
    busca: lerTexto(query.busca),
    precoMin,
    precoMax,
    ordem,
    direcao,
    pagina,
    limite,
    emEstoque,
  };
}

export async function listar(req: Request, res: Response): Promise<void> {
  const resultado = await servico.pesquisar(obterFiltros(req.query));
  res.status(HttpStatus.ok).json(resultado);
}

export async function buscar(req: RequisicaoComId, res: Response): Promise<void> {
  const produto = await servico.buscar(obterId(req));
  res.status(HttpStatus.ok).json(produto);
}

export async function criar(req: Request, res: Response): Promise<void> {
  const corpo: unknown = req.body;

  if (!ehProdutoNovo(corpo)) {
    throw new ErroHttp(HttpStatus.invalidEntity, "Campos obrigatórios: nome e preco");
  }

  const novo = await servico.criar(corpo);
  res.status(HttpStatus.created).location(`/produtos/${novo.id}`).json(novo);
}

export async function substituir(req: RequisicaoComId, res: Response): Promise<void> {
  const id = obterId(req);
  const corpo: unknown = req.body;

  if (!ehProdutoNovo(corpo)) {
    throw new ErroHttp(HttpStatus.invalidEntity, "Campos obrigatórios: nome e preco");
  }

  res.status(HttpStatus.ok).json(await servico.substituir(id, corpo));
}

export async function atualizar(req: RequisicaoComId, res: Response): Promise<void> {
  const id = obterId(req);
  const corpo: unknown = req.body;

  if (!ehProdutoParcial(corpo)) {
    throw new ErroHttp(HttpStatus.invalidEntity, "Campos com tipo inválido");
  }

  res.status(HttpStatus.ok).json(await servico.atualizar(id, corpo));
}

export async function remover(req: RequisicaoComId, res: Response): Promise<void> {
  await servico.remover(obterId(req));
  res.status(HttpStatus.noContent).end();
}

export async function estatisticas(req: Request, res: Response): Promise<void> {
  res.status(HttpStatus.ok).json(await servico.estatisticas());
}