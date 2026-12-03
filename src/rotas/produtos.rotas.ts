import { Router } from "express";
import * as controller from '../controllers/produtos.controller';
import {metodoNaoPermitido} from '../middlewares/metodo-nao-permitido'

export const produtosRotas = Router();

produtosRotas.get('/estatisticas', controller.estatisticas);


produtosRotas.route('/')
.get(controller.listar)
.post(controller.criar)
.all(metodoNaoPermitido);

produtosRotas.route('/:id')
.get(controller.buscar)
.patch(controller.atualizar)
.put(controller.substituir)
.delete(controller.remover)
.all(metodoNaoPermitido)