"""Catálogo fictício inicial. Não cria usuários ou senhas de demonstração."""

from datetime import timedelta
import json

from .config import BASE_DIR
from .domain import today
from .repository import Repository, dump
from .schemas import Opportunity


def seed_catalog(database):
    examples = json.loads((BASE_DIR / "seed.json").read_text(encoding="utf-8"))
    with database.connect() as connection:
        repository = Repository(connection)
        for item in examples:
            existing = repository.opportunity(item["id"])
            if existing is not None:
                # Completa só a configuração recém-introduzida; preserva prazos,
                # requisitos, perfis, histórico e configurações já cadastradas.
                if existing.get("compatibilidade") is None and "compatibilidade" in item:
                    config = Opportunity.model_validate({**existing, "compatibilidade": item["compatibilidade"]})
                    connection.execute("UPDATE oportunidades SET compatibilidade = ? WHERE id = ?",
                                       (dump(config.compatibilidade.model_dump()), item["id"]))
                continue
            # Prazo relativo somente na primeira inserção; reiniciar não renova editais.
            opportunity = Opportunity.model_validate({
                **item, "data_limite": today() + timedelta(days=90),
            }).model_dump(mode="json")
            repository.add_opportunity(opportunity)

