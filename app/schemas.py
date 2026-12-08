"""Pydantic models for each step's output. Kept to JSON-schema features Gemini accepts."""

from datetime import date
from typing import Literal

from pydantic import BaseModel, Field, field_validator


class TextField(BaseModel):
    value: str | None = Field(None, description="The value, or null if the letter does not say.")
    source_quote: str = Field("", description="Exact text copied from the letter that supports the value.")
    confidence: float = Field(0.0, ge=0.0, le=1.0)


class BoxedField(TextField):
    """A field the screen shows with its line marked on the photo: sender, amount and deadline.

    Only these three get a box, because each box costs the read step output tokens and the
    web code (buildFactsSection in web/app.js) draws boxes for these three alone.
    """

    box: list[int] = Field(
        default_factory=list,
        description="Where source_quote sits on the image: [ymin, xmin, ymax, xmax], each scaled 0-1000. Empty if there is no quote.",
    )


class AmountField(BoxedField):
    value: float | None = Field(None, description="Amount owed or billed, as a number without currency symbols.")


def _iso(v: str | None) -> str | None:
    """YYYY-MM-DD, normalised. The error names no value: it can reach the logs."""
    if v is None:
        return None
    try:
        return date.fromisoformat(v).isoformat()
    except ValueError:
        raise ValueError("not a YYYY-MM-DD date") from None


class DateField(BoxedField):
    value: str | None = Field(None, description="Date as YYYY-MM-DD, or null.")

    @field_validator("value")
    @classmethod
    def _iso_date(cls, v: str | None) -> str | None:
        return _iso(v)


class LetterExtraction(BaseModel):
    """Step 1: what the letter says, with the original text beside each field."""

    sender: BoxedField
    letter_type: Literal["bill", "notice", "appeal", "reminder", "sms", "other"]
    amount: AmountField
    currency: str = "SGD"
    deadline: DateField
    required_action: TextField
    if_ignored: TextField = Field(
        default_factory=TextField,
        description="What the letter itself says will happen if the person does not act (late fee, penalty, further action, service cut-off). Null if the letter does not say.",
    )
    help_offered: TextField = Field(
        default_factory=TextField,
        description="What the letter itself says the person can do if they have difficulty or questions (who to contact, an instalment plan, an appeal, financial help). Null if the letter does not say.",
    )
    warning: TextField = Field(
        default_factory=TextField,
        description="What the letter itself warns the person not to do, or says about paying later (e.g. 'do not pay the contractor directly', 'a separate bill will follow', 'we will never ask for your OTP'). Null if the letter does not say.",
    )
    reference_no: TextField
    urgency: Literal["low", "medium", "high"]
    language_detected: str

    def low_confidence_fields(self, threshold: float) -> list[str]:
        fields = ("sender", "amount", "deadline", "required_action", "reference_no")
        return [
            name for name in fields
            if getattr(self, name).value is not None and getattr(self, name).confidence < threshold
        ]


class Task(BaseModel):
    title: str = Field(description="Short action, e.g. 'Pay HDB arrears $1,240.50'.")
    due_date: str | None = Field(None, description="YYYY-MM-DD, or null if there is no deadline.")
    assignee: Literal["senior", "caregiver"]
    optional: bool = Field(
        False, description="True for a step only needed in some cases (e.g. 'if paying is hard, call to ask for a plan'). Ticking the other steps finishes the letter.",
    )

    @field_validator("due_date")
    @classmethod
    def _iso_date(cls, v: str | None) -> str | None:
        return _iso(v)


class ScamRisk(BaseModel):
    level: Literal["none", "low", "high"]
    reasons: list[str] = Field(default_factory=list)


class PlanSections(BaseModel):
    """The result page's three rows, in the explanation language. Each one only from the letter
    (or, for if_hard, a scheme from the catalogue); null when the letter doesn't say."""

    how_to_pay: str | None = Field(
        None, description="How the letter says to pay: the ways it lists and the reference to quote. Null if it doesn't say or nothing is owed.",
    )
    if_ignored: str | None = Field(
        None, description="What the letter itself says happens if the person doesn't act, from `if_ignored`. Null if it doesn't say. Never add a fine, fee or consequence.",
    )
    if_hard: str | None = Field(
        None, description="Help if paying is hard: what `help_offered` says, and any scheme you picked, saying it may help and the agency decides. Null if neither.",
    )


class LetterPlan(BaseModel):
    """Step 2: plain explanation, tasks, schemes that may apply, scam flag."""

    language: str = Field(description="Language of the explanation, e.g. 'zh' or 'en'.")
    explanation: str = Field(description="Plain explanation at primary-school reading level.")
    tasks: list[Task] = Field(default_factory=list)
    scheme_ids: list[str] = Field(
        default_factory=list, max_length=2,
        description="Up to 2 IDs from the scheme catalogue given in the prompt. Never a URL.",
    )
    scam_risk: ScamRisk
    suggested_questions: list[str] = Field(
        default_factory=list,
        description="Up to 3 short questions the senior may want to ask about this letter, in the explanation language.",
    )
    sections: PlanSections | None = Field(
        None, description="One or two short sentences each, in the explanation language. Null for a scam.",
    )


class AskAnswer(BaseModel):
    """Step 4: answer one question about the letter, typed or spoken."""

    question: str = Field(description="The question as asked, written out in the answer language. Empty if the recording was unclear.")
    on_topic: bool = Field(description="False if the question is not about this letter or what to do next.")
    answer: str = Field(description="2 to 4 short sentences in the answer language.")
    source_quote: str | None = Field(
        None, description="One source_quote from the letter fields that supports the answer, copied exactly, or null.",
    )


class LetterCite(BaseModel):
    letter: str = Field(description="The id of one of her letters, as given (L1, L2, ...).")
    source_quote: str | None = Field(
        None, description="One source_quote from that letter's fields that supports the answer, copied exactly, or null.",
    )


class HouseholdAnswer(BaseModel):
    """Answer one question about all of her letters, typed or spoken."""

    question: str = Field(description="The question as asked, written out in the answer language. Empty if the recording was unclear.")
    on_topic: bool = Field(description="False if the question is not about her letters or what to do next.")
    answer: str = Field(description="2 to 4 short sentences in the answer language.")
    letters: list[LetterCite] = Field(
        default_factory=list, description="The letters the answer is about, most important first, at most 3.",
    )


class TranslatedSteps(BaseModel):
    """A letter's steps in another family member's language (the Family card)."""

    steps: list[str] = Field(description="The same steps in the target language: one for each step given, in the same order.")
