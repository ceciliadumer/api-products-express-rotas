// Os tipos de erro de negócio: não falam em HTTP

export type TipoErroNegocio = 'nao-encontrado' | 'conflito' | 'regra-violada';

export class ErroNegocio extends Error {

    readonly tipo: TipoErroNegocio;

    constructor(tipo: TipoErroNegocio, mensagem: string) {
        super(mensagem);
        this.name = 'ErroNegocio';
        this.tipo = tipo;
    }
    
}