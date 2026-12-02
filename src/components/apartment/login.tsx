import { useState, type FormEvent } from "react";
import { useNavigate } from "@tanstack/react-router";
import { Building2, ArrowRight, Eye, EyeOff, ShieldCheck } from "lucide-react";
import axios from "axios";
import { Button } from "@/components/ui/button";
import building from "@/assets/apartment-building.png.asset.json";
import { signIn } from "@/services/auth";
import { startDemo } from "@/services/api";
import { useApartment } from "./context";
export function LoginPage() {
  const s = useApartment();
  const navigate = useNavigate();
  const [visible, setVisible] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    setError("");
    setLoading(true);
    try {
      const user = await signIn(String(fd.get("email") ?? ""), String(fd.get("password") ?? ""));
      s.setUser(user);
      s.setRole(user.role);
      s.setReduced(user.profile.reducedMotion);
      await navigate({ to: user.role === "Admin" ? "/" : "/dairem" });
    } catch (error) {
      setError(
        axios.isAxiosError(error) && !error.response
          ? "Hesap servisine henüz bağlanılamıyor. Demo görünümüyle devam edebilirsiniz."
          : "Giriş yapılamadı. E-posta ve şifrenizi kontrol edin.",
      );
    } finally {
      setLoading(false);
    }
  }
  async function demo(role: "Admin" | "Resident") {
    startDemo();
    s.setUser(null);
    s.setRole(role);
    s.setEpoch((v) => v + 1);
    await navigate({ to: role === "Admin" ? "/" : "/dairem" });
  }
  return (
    <main className="b-login">
      <section className="b-login-image">
        <img src={building.url} alt="Güneş Apartmanı, sıcak ışıklı modern konut binası" />
        <div className="b-login-image-copy">
          <span className="b-login-mark">
            <Building2 /> Blok360
          </span>
          <h1>
            Bir binadan
            <br />
            çok daha fazlası.
          </h1>
          <p>Güneş Apartmanı</p>
        </div>
      </section>
      <section className="b-login-form">
        <span className="b-login-mark">
          <Building2 /> Blok360
        </span>
        <p className="b-eyebrow">APARTMAN & SİTE YÖNETİMİ</p>
        <h2>Tekrar hoş geldiniz.</h2>
        <p className="subtitle">Hesabınıza giriş yapın.</p>
        <form onSubmit={submit}>
          <label className="form-field">
            E-posta
            <input
              type="email"
              name="email"
              autoComplete="username"
              required
              placeholder="adiniz@ornek.com"
            />
          </label>
          <label className="form-field">
            Şifre
            <div className="b-password">
              <input
                type={visible ? "text" : "password"}
                name="password"
                autoComplete="current-password"
                required
              />
              <Button
                type="button"
                variant="nav"
                size="icon"
                aria-label={visible ? "Şifreyi gizle" : "Şifreyi göster"}
                onClick={() => setVisible((v) => !v)}
              >
                {visible ? <EyeOff /> : <Eye />}
              </Button>
            </div>
          </label>
          {error && (
            <p className="b-error" role="alert">
              {error}
            </p>
          )}
          <Button type="submit" variant="pill" className="b-login-submit" disabled={loading}>
            {loading ? "Giriş yapılıyor…" : "Giriş Yap"}
            <ArrowRight />
          </Button>
        </form>
        <div className="b-demo-divider">DEMO GÖRÜNÜMÜ</div>
        <div className="b-demo-buttons">
          <Button variant="glass" disabled={loading} onClick={() => demo("Admin")}>
            Yönetici
            <ArrowRight />
          </Button>
          <Button variant="glass" disabled={loading} onClick={() => demo("Resident")}>
            Daire Sakini
            <ArrowRight />
          </Button>
        </div>
        <p className="b-login-footnote">
          <ShieldCheck /> Demo verileri bu oturumda geçerlidir.
        </p>
      </section>
    </main>
  );
}
