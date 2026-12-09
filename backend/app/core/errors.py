class ServiceError(Exception):
    """Erro de regra de negócio.

    Os services lançam este erro sem conhecer HTTP; um handler em `app.main`
    converte para a resposta `{"detail": ...}` com o status indicado.
    """

    def __init__(self, message: str, status_code: int = 400):
        super().__init__(message)
        self.message = message
        self.status_code = status_code
