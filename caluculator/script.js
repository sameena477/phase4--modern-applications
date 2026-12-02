const display = document.querySelector("#display");
const expression = document.querySelector("#expression");
const keypad = document.querySelector(".keypad");

let currentInput = "0";
let storedValue = null;
let operator = null;
let waitingForOperand = false;
let justEvaluated = false;
let hasError = false;

function render() {
  display.textContent = currentInput;
  expression.textContent = operator && storedValue !== null
    ? `${formatNumber(storedValue)} ${operatorSymbol(operator)}`
    : "";
}

function formatNumber(value) {
  return String(Number(value.toPrecision(12)));
}

function operatorSymbol(value) {
  return { "/": "÷", "*": "×", "-": "−", "+": "+" }[value];
}

function resetAfterError() {
  if (hasError) {
    currentInput = "0";
    storedValue = null;
    operator = null;
    waitingForOperand = false;
    justEvaluated = false;
    hasError = false;
  }
}

function inputDigit(digit) {
  resetAfterError();
  if (justEvaluated) {
    currentInput = digit;
    justEvaluated = false;
  } else if (waitingForOperand) {
    currentInput = digit;
    waitingForOperand = false;
  } else if (currentInput === "0") {
    currentInput = digit;
  } else if (currentInput.replace("-", "").length < 14) {
    currentInput += digit;
  }
  render();
}

function inputDecimal() {
  resetAfterError();
  if (justEvaluated || waitingForOperand) {
    currentInput = "0.";
    waitingForOperand = false;
    justEvaluated = false;
  } else if (!currentInput.includes(".")) {
    currentInput += ".";
  }
  render();
}

function calculate(left, right, operation) {
  switch (operation) {
    case "+": return left + right;
    case "-": return left - right;
    case "*": return left * right;
    case "/": return right === 0 ? null : left / right;
    default: return right;
  }
}

function setResult(value) {
  if (value === null || !Number.isFinite(value)) {
    currentInput = "Error";
    hasError = true;
  } else {
    currentInput = formatNumber(value);
  }
  storedValue = null;
  operator = null;
  waitingForOperand = false;
  justEvaluated = true;
  render();
}

function chooseOperator(nextOperator) {
  resetAfterError();
  const inputValue = Number(currentInput);

  if (operator && !waitingForOperand) {
    const result = calculate(storedValue, inputValue, operator);
    if (result === null || !Number.isFinite(result)) {
      setResult(result);
      return;
    }
    currentInput = formatNumber(result);
    storedValue = result;
  } else if (storedValue === null || justEvaluated) {
    storedValue = inputValue;
  }

  operator = nextOperator;
  waitingForOperand = true;
  justEvaluated = false;
  render();
}

function performEquals() {
  if (!operator || storedValue === null || waitingForOperand) return;
  const left = storedValue;
  const right = Number(currentInput);
  const activeOperator = operator;
  setResult(calculate(left, right, activeOperator));
  expression.textContent = `${formatNumber(left)} ${operatorSymbol(activeOperator)} ${formatNumber(right)} =`;
}

function applyAction(action) {
  switch (action) {
    case "clear":
      currentInput = "0";
      storedValue = null;
      operator = null;
      waitingForOperand = false;
      justEvaluated = false;
      hasError = false;
      render();
      break;
    case "sign":
      resetAfterError();
      if (currentInput !== "0") currentInput = String(-Number(currentInput));
      render();
      break;
    case "percent":
      resetAfterError();
      currentInput = formatNumber(Number(currentInput) / 100);
      render();
      break;
    case "decimal":
      inputDecimal();
      break;
    case "backspace":
      resetAfterError();
      if (justEvaluated || waitingForOperand) return;
      currentInput = currentInput.length > 1
        ? currentInput.slice(0, -1)
        : "0";
      if (currentInput === "-") currentInput = "0";
      render();
      break;
    case "equals":
      performEquals();
      break;
  }
}

keypad.addEventListener("click", (event) => {
  const button = event.target.closest("button");
  if (!button) return;

  if (button.dataset.digit !== undefined) {
    inputDigit(button.dataset.digit);
  } else if (button.dataset.operator) {
    chooseOperator(button.dataset.operator);
  } else if (button.dataset.action) {
    applyAction(button.dataset.action);
  }
});

document.addEventListener("keydown", (event) => {
  if (/^[0-9]$/.test(event.key)) {
    inputDigit(event.key);
  } else if (event.key === ".") {
    inputDecimal();
  } else if (["+", "-", "*", "/"].includes(event.key)) {
    chooseOperator(event.key);
  } else if (event.key === "Enter" || event.key === "=") {
    event.preventDefault();
    performEquals();
  } else if (event.key === "Backspace") {
    applyAction("backspace");
  } else if (event.key === "Escape") {
    applyAction("clear");
  } else if (event.key === "%") {
    applyAction("percent");
  }
});

render();
