import Link from "next/link";
import Icon from "@/components/ui/Icon";
import WhatsAppIcon from "@/components/ui/WhatsAppIcon";
import { getFact, siteContent } from "@/lib/programme";
import { whatsappHref } from "@/lib/whatsapp";
import styles from "@/app/courses/courses.module.css";

function Column({ title, icon, items }) {
  return (
    <div className={`glass-card ${styles.includedCard}`}>
      <h3 className={styles.infoTitle}>{title}</h3>
      <ul>
        {items.map((item) => (
          <li key={item}><Icon name={icon} tone="inherit" /> <span>{item}</span></li>
        ))}
      </ul>
    </div>
  );
}

/** Who the programme suits, and what the fee covers. Text: `programme` in data/content.json. */
export default function FeesAndFit() {
  const { fit, fees } = siteContent.programme;
  return (
    <>
      <section className="section" id="who-it-suits">
        <div className="container">
          <h2 className="section-title">{fit.title}</h2>
          <div className={styles.includedGrid}>
            <Column title="It suits your child if" icon="circle-check" items={fit.suits} />
            <Column title="It may not suit you if" icon="circle-alert" items={fit.mayNotSuit} />
          </div>
          <p className={styles.note}>Not sure? <Link href="/contact?subject=talk">Talk to a mentor</Link> about your child before you decide.</p>
        </div>
      </section>

      <div className="divider"></div>

      <section className="section" id="fees">
        <div className="container">
          <p className="section-eyebrow">Fees</p>
          <h2 className="section-title">{fees.question}</h2>
          <p className={styles.sectionSubtitle}>{fees.answer}</p>
          <div className={styles.includedGrid}>
            <Column title="The programme includes" icon="circle-check" items={fees.includes} />
            <Column title="Families pay for separately" icon="circle-alert" items={fees.separate} />
          </div>
          <p className={styles.note}>{getFact("specialist")} Ask us about their fees too.</p>
          <a
            href={whatsappHref(`Hi DS Inventek, please tell me the fee for ${siteContent.programme.name}. My child is in grade: `)}
            className={`btn-primary ${styles.feeButton}`}
            target="_blank"
            rel="noopener noreferrer"
            data-location="fees"
          >
            <WhatsAppIcon sign /> Ask for the fee on WhatsApp
          </a>
        </div>
      </section>
    </>
  );
}
