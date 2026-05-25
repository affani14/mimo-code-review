import { NextResponse } from "next/server";
import { addReview } from "@/lib/store";

const DEMO_DIFFS = [
  {
    title: "feat: add user authentication with JWT",
    repo: "affani14/toko-bangunan",
    diff: `diff --git a/src/auth/login.ts b/src/auth/login.ts
new file mode 100644
--- /dev/null
+++ b/src/auth/login.ts
@@ -0,0 +1,25 @@
+import jwt from 'jsonwebtoken';
+import bcrypt from 'bcrypt';
+
+const SECRET = 'my-secret-key-123';
+
+export async function login(email: string, password: string) {
+  const user = await db.query('SELECT * FROM users WHERE email = ?', [email]);
+  if (!user) throw new Error('User not found');
+  
+  const valid = await bcrypt.compare(password, user.password_hash);
+  if (!valid) throw new Error('Invalid password');
+  
+  const token = jwt.sign({ id: user.id, role: user.role }, SECRET, { expiresIn: '24h' });
+  return { token, user: { id: user.id, name: user.name, role: user.role } };
+}
+
+export async function verifyToken(token: string) {
+  try {
+    return jwt.verify(token, SECRET);
+  } catch {
+    return null;
+  }
+}`,
  },
  {
    title: "fix: prevent race condition in stock update",
    repo: "affani14/kripikflow",
    diff: `diff --git a/src/services/stock.ts b/src/services/stock.ts
--- a/src/services/stock.ts
+++ b/src/services/stock.ts
@@ -10,8 +10,12 @@
 export async function updateStock(productId: string, quantity: number) {
-  const product = await db.products.findById(productId);
-  product.stock += quantity;
-  await product.save();
-  return product;
+  const result = await db.transaction(async (trx) => {
+    const product = await trx('products')
+      .where('id', productId)
+      .forUpdate()
+      .first();
+    
+    const newStock = product.stock + quantity;
+    if (newStock < 0) throw new Error('Insufficient stock');
+    
+    await trx('products')
+      .where('id', productId)
+      .update({ stock: newStock, updated_at: new Date() });
+    
+    return { ...product, stock: newStock };
+  });
+  return result;
 }`,
  },
  {
    title: "feat: add automated PDF invoice generation",
    repo: "affani14/toko-bangunan",
    diff: `diff --git a/src/services/invoice.ts b/src/services/invoice.ts
new file mode 100644
--- /dev/null
+++ b/src/services/invoice.ts
@@ -0,0 +1,30 @@
+import PDFDocument from 'pdfkit';
+import { formatCurrency, formatDate } from '../utils';
+
+export async function generateInvoice(order: Order) {
+  const doc = new PDFDocument();
+  const chunks: Buffer[] = [];
+  
+  doc.on('data', (chunk) => chunks.push(chunk));
+  
+  doc.fontSize(20).text('INVOICE', { align: 'center' });
+  doc.moveDown();
+  doc.fontSize(12).text(\`Order: \${order.id}\`);
+  doc.text(\`Date: \${formatDate(order.createdAt)}\`);
+  doc.text(\`Customer: \${order.customerName}\`);
+  doc.moveDown();
+  
+  for (const item of order.items) {
+    doc.text(\`\${item.name} x\${item.qty}  \${formatCurrency(item.price * item.qty)}\`);
+  }
+  
+  doc.moveDown();
+  doc.fontSize(14).text(\`Total: \${formatCurrency(order.total)}\`, { align: 'right' });
+  
+  doc.end();
+  
+  return new Promise<Buffer>((resolve) => {
+    doc.on('end', () => resolve(Buffer.concat(chunks)));
+  });
+}`,
  },
];

export async function GET() {
  const demo = DEMO_DIFFS[Math.floor(Math.random() * DEMO_DIFFS.length)];

  const agentResults = [
    {
      agent: "Security Sentinel",
      role: "security",
      issues: [
        {
          severity: "high",
          line: "const SECRET = 'my-secret-key-123'",
          description: "Hardcoded JWT secret key in source code",
          fix: "Move to environment variable: process.env.JWT_SECRET",
        },
        {
          severity: "medium",
          line: "jwt.sign({ id: user.id, role: user.role }, SECRET)",
          description: "Token includes role without validation",
          fix: "Validate role against database before including in token",
        },
      ],
      summary:
        "Found hardcoded secret and potential privilege escalation risk. JWT implementation needs environment variable configuration and role validation.",
      score: 45,
      tokensUsed: { input: 2847, output: 423 },
    },
    {
      agent: "Logic Auditor",
      role: "logic",
      issues: [
        {
          severity: "medium",
          line: "if (!user) throw new Error('User not found')",
          description: "Error message leaks user existence information",
          fix: "Use generic message: 'Invalid credentials'",
        },
        {
          severity: "low",
          line: "{ expiresIn: '24h' }",
          description: "Token expiry too long for sensitive operations",
          fix: "Consider shorter expiry (15m) with refresh token pattern",
        },
      ],
      summary:
        "Authentication flow is functional but has information disclosure and token lifetime concerns. Recommend implementing refresh token pattern.",
      score: 68,
      tokensUsed: { input: 2654, output: 389 },
    },
    {
      agent: "Quality Guardian",
      role: "quality",
      issues: [
        {
          severity: "medium",
          line: "import jwt from 'jsonwebtoken'",
          description: "No input validation on email/password parameters",
          fix: "Add zod/joi schema validation before processing",
        },
        {
          severity: "low",
          line: "export async function login",
          description: "Missing JSDoc documentation for public API",
          fix: "Add @param and @returns JSDoc comments",
        },
        {
          severity: "low",
          line: "catch { return null; }",
          description: "Silent error swallowing in verifyToken",
          fix: "Log verification failures for monitoring",
        },
      ],
      summary:
        "Code is functional but lacks input validation and error logging. Recommend adding schema validation and structured logging.",
      score: 72,
      tokensUsed: { input: 2234, output: 356 },
    },
  ];

  const totalTokens = {
    input: agentResults.reduce((s, r) => s + r.tokensUsed.input, 0),
    output: agentResults.reduce((s, r) => s + r.tokensUsed.output, 0),
  };

  const avgScore = Math.round(
    agentResults.reduce((s, r) => s + r.score, 0) / agentResults.length
  );

  addReview({
    id: crypto.randomUUID(),
    timestamp: new Date().toISOString(),
    prTitle: demo.title,
    repo: demo.repo,
    agents: agentResults.map((r) => ({
      name: r.agent,
      score: r.score,
      issueCount: r.issues.length,
      tokensUsed: r.tokensUsed,
    })),
    totalTokens,
    avgScore,
  });

  return NextResponse.json({
    prTitle: demo.title,
    repo: demo.repo,
    results: agentResults,
    totalTokens,
    avgScore,
  });
}
