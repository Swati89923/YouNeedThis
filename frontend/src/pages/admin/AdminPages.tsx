import type { ReactNode } from "react";
import { Link } from "react-router-dom";
import { errorMessage } from "../../api/client";
import { api } from "../../api/endpoints";
import { useToast } from "../../components/Toast";
import { EmptyState, ErrorState, PageHeader, Spinner, Stars, StatCard } from "../../components/ui";
import { useAsync } from "../../hooks/useAsync";
import { formatMoney } from "../../lib/format";

export function AdminOverview() {
  const { data, error, reload } = useAsync(() => api.adminStats());
  return (
    <>
      <PageHeader title="Super admin" subtitle="Everything on the platform." />
      {error && <ErrorState message={error} onRetry={reload} />}
      {!data && !error && <Spinner />}
      {data && (
        <>
          <div className="stats">
            <StatCard label="Product owners" value={data.owners} />
            <StatCard label="Reviewers" value={data.reviewers} />
            <StatCard label="Products" value={data.products} />
            <StatCard label="Reviews waiting" value={data.pendingReviews} tone={data.pendingReviews ? "warn" : "default"} />
            <StatCard label="Money received" value={formatMoney(data.fundedAmount)} tone="good" />
            <StatCard label="Paid to reviewers" value={formatMoney(data.paidToReviewers)} />
            <StatCard label="Held in escrow" value={formatMoney(data.heldInEscrow)} />
            <StatCard label="Payouts waiting" value={data.withdrawalsWaiting} tone={data.withdrawalsWaiting ? "warn" : "default"} />
          </div>
          <div className="cta-row">
            <Link className="btn btn-primary" to="/admin/withdrawals">
              Pay reviewers
            </Link>
            <Link className="btn btn-secondary" to="/admin/reviews">
              Check reviews
            </Link>
          </div>
        </>
      )}
    </>
  );
}

/** Loads a list, shows it as a table and reloads after an action. */
function Table<T extends { id: number }>({
  title,
  load,
  head,
  row,
}: {
  title: string;
  load: () => Promise<T[]>;
  head: string[];
  row: (item: T, run: (action: Promise<unknown>) => void) => ReactNode[];
}) {
  const { data, error, reload } = useAsync(load);
  const toast = useToast();
  const run = (action: Promise<unknown>) => {
    action.then(reload, (e) => toast.error(errorMessage(e)));
  };

  return (
    <>
      <PageHeader title={title} />
      {error && <ErrorState message={error} onRetry={reload} />}
      {!data && !error && <Spinner />}
      {data?.length === 0 && <EmptyState title="Nothing here yet" />}
      {!!data?.length && (
        <div className="card overflow-x-auto p-0!">
          <table className="w-full border-collapse text-left text-sm">
            <thead>
              <tr>
                {head.map((h) => (
                  <th key={h} className="border-b border-line px-4 py-3 whitespace-nowrap text-dim">
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {data.map((item) => (
                <tr key={item.id} className="border-b border-line last:border-0">
                  {row(item, run).map((cell, i) => (
                    <td key={head[i]} className="px-4 py-3 align-middle">
                      {cell}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </>
  );
}

export function AdminUsers() {
  return (
    <Table
      title="Users"
      load={api.adminUsers}
      head={["Name", "Email", "Role", "Score", "Access"]}
      row={(u, run) => [
        u.name,
        u.email,
        u.role === "DEVELOPER" ? "Product owner" : u.role === "REVIEWER" ? "Reviewer" : "Super admin",
        u.score,
        u.role === "ADMIN" ? (
          "Always"
        ) : (
          <button className={u.blocked ? "btn btn-secondary" : "btn btn-danger-ghost"} onClick={() => run(api.blockUser(u.id, !u.blocked))}>
            {u.blocked ? "Unblock" : "Block"}
          </button>
        ),
      ]}
    />
  );
}

export function AdminProducts() {
  return (
    <Table
      title="Products"
      load={api.adminProducts}
      head={["Product", "Owner", "Pay", "Slots", "Funded", "Visibility"]}
      row={(p, run) => [
        <Link to={`/projects/${p.id}`}>{p.name}</Link>,
        p.owner,
        formatMoney(p.payPerReview),
        p.slotsLeft,
        p.funded ? "Yes" : "No",
        <button className={p.hidden ? "btn btn-secondary" : "btn btn-danger-ghost"} onClick={() => run(api.hideProduct(p.id, !p.hidden))}>
          {p.hidden ? "Show" : "Hide"}
        </button>,
      ]}
    />
  );
}

export function AdminReviews() {
  return (
    <Table
      title="Reviews waiting"
      load={api.adminPendingReviews}
      head={["Product", "Reviewer", "Rating", "Review", "Decision"]}
      row={(f, run) => [
        f.projectName,
        f.reviewerName,
        <Stars value={f.rating} />,
        <span className="block max-w-md whitespace-pre-wrap">{f.comment}</span>,
        <div className="flex gap-2">
          <button className="btn btn-primary" onClick={() => run(api.adminDecideReview(f.id, "approve"))}>
            Approve
          </button>
          <button className="btn btn-danger-ghost" onClick={() => run(api.adminDecideReview(f.id, "reject"))}>
            Reject
          </button>
        </div>,
      ]}
    />
  );
}

export function AdminPayments() {
  return (
    <Table
      title="Razorpay payments"
      load={api.adminPayments}
      head={["Product", "Owner", "Amount", "Status", "Order", "Payment"]}
      row={(p) => [
        p.product,
        p.owner,
        formatMoney(p.amount),
        p.status === "PAID" ? "Paid" : p.status === "REFUND_DUE" ? "Refund due (paid twice)" : "Not completed",
        p.orderId,
        p.paymentId ?? "–",
      ]}
    />
  );
}

export function AdminWithdrawals() {
  return (
    <Table
      title="Reviewer payouts"
      load={api.adminWithdrawals}
      head={["Reviewer", "Email", "Amount", "UPI ID", "Status"]}
      row={(w, run) => [
        w.userName,
        w.userEmail,
        formatMoney(w.amount),
        w.upiId ?? "–",
        w.status === "REQUESTED" ? (
          <div className="flex gap-2">
            <button className="btn btn-primary" onClick={() => run(api.resolveWithdrawal(w.id, "paid"))}>
              Mark paid
            </button>
            <button className="btn btn-danger-ghost" onClick={() => run(api.resolveWithdrawal(w.id, "reject"))}>
              Reject
            </button>
          </div>
        ) : w.status === "PAID" ? (
          "Paid"
        ) : (
          "Rejected"
        ),
      ]}
    />
  );
}
