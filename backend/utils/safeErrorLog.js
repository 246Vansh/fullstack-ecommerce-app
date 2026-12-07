// What an unexpected error may write to the production log: its type, code
// and stack frames, never its message. Prisma/driver messages can contain the
// SQL, query arguments (user input) or connection details. Outside production
// the full error is logged, for debugging.
export function describeError(err) {
    const name = typeof err?.name === "string" ? err.name : typeof err;
    const code = /^[A-Za-z0-9_.-]{1,64}$/.test(String(err?.code ?? "")) ? err.code : undefined;
    const frames = String(err?.stack ?? "")
        .split("\n")
        .filter((line) => /^\s+at\s/.test(line))
        .slice(0, 10)
        .join("\n");

    return `${name}${code ? ` [${code}]` : ""}${frames ? `\n${frames}` : ""}`;
}

export function logError(context, err, env = process.env) {
    if (env.NODE_ENV === "production") {
        console.error(`${context}: ${describeError(err)}`);
    } else {
        console.error(`${context}:`, err);
    }
}
