import Link from 'next/link';
import { ArrowLeft, Blocks } from 'lucide-react';
export function ModulePlaceholder({
  title,
  description,
}: {
  title: string;
  description: string;
}) {
  return (
    <section className="placeholder">
      <span className="placeholder-icon">
        <Blocks size={30} />
      </span>
      <p className="muted">基础框架已就绪</p>
      <h1>{title}</h1>
      <p>{description}</p>
      <p className="muted">
        当前阶段仅提供工程入口，业务功能将在后续里程碑实现。
      </p>
      <Link href="/zh-CN" className="button">
        <ArrowLeft size={16} /> 返回市场总览
      </Link>
    </section>
  );
}
