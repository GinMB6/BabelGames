"""Eventos de dominio y transporte de correo."""
from abc import ABC, abstractmethod
from dataclasses import dataclass
from urllib.request import Request, urlopen
from html import escape
import json
import os


@dataclass(frozen=True)
class Correo:
    destino: str
    asunto: str
    texto: str


class ObservadorCorreo(ABC):
    @abstractmethod
    def notificar(self, correo: Correo):
        """Entrega el correo que produjo el evento."""


class Brevo(ObservadorCorreo):
    def notificar(self, correo):
        solicitud = Request(
            "https://api.brevo.com/v3/smtp/email",
            headers={"api-key": os.environ["BREVO_API_KEY"], "Content-Type": "application/json"},
            data=json.dumps({
                "sender": {"email": os.environ["BREVO_SENDER_EMAIL"], "name": "BabelGames"},
                "to": [{"email": correo.destino}],
                "subject": correo.asunto,
                "htmlContent": f"<p>{escape(correo.texto)}</p>",
                "textContent": correo.texto,
            }).encode(),
        )
        with urlopen(solicitud, timeout=10) as respuesta:
            respuesta.read()


class EventosCorreo:
    def __init__(self):
        self._observadores = []

    def suscribir(self, observador: ObservadorCorreo):
        self._observadores.append(observador)

    def publicar(self, correo):
        for observador in self._observadores:
            observador.notificar(correo)


eventos = EventosCorreo()
eventos.suscribir(Brevo())
