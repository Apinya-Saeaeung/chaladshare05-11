// ✅ src/pages/PostDetail.jsx — เรียก API แบบเดียวกับเวอร์ชันเก่า แต่ยังมีฟีเจอร์ใหม่ครบ
import React, { useState, useEffect } from "react";
import { useNavigate, useParams } from "react-router-dom";
import axios from "axios";
import { FaArrowLeft } from "react-icons/fa";
import { AiFillHeart, AiOutlineHeart } from "react-icons/ai";
import { BsBookmark, BsBookmarkFill } from "react-icons/bs";
import { FiShare2 } from "react-icons/fi";

import Sidebar from "./Sidebar";
import "../component/PostDetail.css";

const API_HOST = "http://localhost:8080"; // ✅ ใช้แบบเดียวกับเวอร์ชันเก่า

const toAbsUrl = (p) => {
  if (!p) return "";
  if (p.startsWith("http")) return p;
  const clean = p.replace(/^\./, "");
  return `${API_HOST}${clean.startsWith("/") ? clean : `/${clean}`}`;
};

const PostDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();

  const [post, setPost] = useState(null);
  const [liked, setLiked] = useState(false);
  const [likes, setLikes] = useState(0);
  const [saved, setSaved] = useState(false);
  const [loading, setLoading] = useState(true);
  const [err, setErr] = useState("");
  const [pages, setPages] = useState([]);
  const [currentIndex, setCurrentIndex] = useState(0);

  // === โหลดข้อมูลโพสต์ ===
  useEffect(() => {
    (async () => {
      try {
        setLoading(true);
        setErr("");

        // ✅ เรียก /posts/:id แบบเดิม (ไม่มี /api/v1)
        const res = await axios.get(`/posts/${id}`);
        const payload = res?.data?.data ?? res?.data ?? {};
        const data = payload?.post ?? payload ?? {};

        if (!data || (!data.post_id && !data.id)) {
          setErr("ไม่พบโพสต์");
          return;
        }

        const mapped = {
          id: data.post_id,
          title: data.post_title,
          description: data.post_description,
          visibility: data.post_visibility,
          file_url: data.file_url ? toAbsUrl(data.file_url) : null,
          author_name: data.author_name,
          author_profile: data.author_profile,
          like_count: data.like_count,
          is_liked: data.is_liked,
          is_saved: data.is_saved,
          tags: data.tags || [],
          post_document_id: data.post_document_id,
        };

        setPost(mapped);
        setLikes(mapped.like_count || 0);
        setLiked(!!mapped.is_liked);
        setSaved(!!mapped.is_saved);
      } catch (e) {
        const st = e?.response?.status;
        if (st === 403) setErr("คุณไม่มีสิทธิ์ดูโพสต์นี้");
        else if (st === 404) setErr("ไม่พบโพสต์");
        else setErr(e?.response?.data?.error || e.message || "โหลดโพสต์ล้มเหลว");
      } finally {
        setLoading(false);
      }
    })();
  }, [id, navigate]);

  // === โหลดภาพจาก PDF ===
  useEffect(() => {
    if (!post?.post_document_id) return;

    (async () => {
      try {
        // ✅ ใช้ path แบบเก่า /posts/pages/:id
        const res = await axios.get(`/posts/pages/${post.id}`);
        const items = Array.isArray(res?.data) ? res.data : [];
        setPages(
          items.map((pg) => ({
            ...pg,
            image_url: toAbsUrl(pg.image_url) || "/img/pdf-placeholder.jpg",
          }))
        );
      } catch (e) {
        console.error("Error loading pages:", e);
      }
    })();
  }, [post?.post_document_id]);

  // === toggle like ===
  const toggleLike = async () => {
    try {
      if (liked) {
        await axios.delete(`/posts/${id}/like`);
        setLikes((prev) => prev - 1);
      } else {
        await axios.post(`/posts/${id}/like`);
        setLikes((prev) => prev + 1);
      }
      setLiked(!liked);
    } catch (e) {
      console.error("Like toggle failed:", e);
    }
  };

  // === toggle save ===
  const toggleSave = () => {
    setSaved(!saved);
    alert(!saved ? "✔️ เพิ่มในรายการที่บันทึก" : "❌ ยกเลิกการบันทึก");
  };

  if (loading)
    return (
      <div className="post-detail">
        <Sidebar />
        <div style={{ padding: 24 }}>กำลังโหลด…</div>
      </div>
    );

  if (err)
    return (
      <div className="post-detail">
        <Sidebar />
        <div style={{ padding: 24, color: "#b00020" }}>{err}</div>
      </div>
    );

  if (!post)
    return (
      <div className="post-detail">
        <Sidebar />
        <div style={{ padding: 24 }}>ไม่พบโพสต์</div>
      </div>
    );

  const visibilityText =
    post.visibility === "friends" ? "เฉพาะเพื่อน" : "สาธารณะ";

  return (
    <div className="post-detail-page">
      <Sidebar />
      <div className="post-detail">
        {/* ปุ่มย้อนกลับ */}
        <div className="post-header">
          <div className="back-btn" onClick={() => navigate(-1)}>
            <FaArrowLeft />
          </div>

          <div className="user-info">
            <img
              src={post.author_profile || "/img/default-profile.png"}
              alt="profile"
              className="profile-img"
            />
            <div className="user-details">
              <h4>{post.author_name || "ไม่ระบุ"}</h4>
              <p className="status">{visibilityText}</p>
            </div>
          </div>
        </div>

        {/* ==== Carousel PDF ==== */}
        <div className="post-image">
          <button
            className="nav-btn left"
            onClick={() =>
              setCurrentIndex((prev) =>
                prev > 0 ? prev - 1 : pages.length - 1
              )
            }
          >
            ‹
          </button>

          <div className="pdf-slide-wrapper">
            {pages.map((p, i) => (
              <img
                key={i}
                src={p.image_url}
                alt={`page ${i + 1}`}
                className={`pdf-page-img ${i === currentIndex ? "active" : ""}`}
              />
            ))}
          </div>

          <button
            className="nav-btn right"
            onClick={() =>
              setCurrentIndex((prev) =>
                prev < pages.length - 1 ? prev + 1 : 0
              )
            }
          >
            ›
          </button>

          <div className="dots">
            {pages.map((_, i) => (
              <div
                key={i}
                className={`dot ${i === currentIndex ? "active" : ""}`}
                onClick={() => setCurrentIndex(i)}
              ></div>
            ))}
          </div>

          <div className="page-counter">
            หน้า {currentIndex + 1} / {pages.length}
          </div>
        </div>

        {/* ส่วนท้ายโพสต์ */}
        <div className="post-footer">
          <div className="actions-row" onClick={(e) => e.stopPropagation()}>
            {/* ❤️ ไลก์ */}
            <span className="likes" onClick={toggleLike}>
              {liked ? (
                <AiFillHeart style={{ color: "red", fontSize: "22px" }} />
              ) : (
                <AiOutlineHeart style={{ color: "black", fontSize: "22px" }} />
              )}
              {likes}
            </span>

            {/* 🔖 และ แชร์ */}
            <div className="action-right">
              <button
                className={`icon-btn ${saved ? "active" : ""}`}
                onClick={toggleSave}
              >
                {saved ? <BsBookmarkFill /> : <BsBookmark />}
              </button>

              <button
                className="icon-btn"
                aria-label="share"
                title="แชร์"
                onClick={() => {
                  const url = window.location.href;
                  if (navigator.share) {
                    navigator.share({
                      title: post.title,
                      text: "ดูสรุปนี้บน ChaladShare",
                      url,
                    });
                  } else {
                    navigator.clipboard.writeText(url);
                    alert("📋 คัดลอกลิงก์แล้ว!");
                  }
                }}
              >
                <FiShare2 />
              </button>
            </div>
          </div>

          <h3 className="post-title">{post.title}</h3>
          <p className="description">{post.description}</p>

          <div className="post-tags">
            {post.tags?.map((tag, i) => (
              <span key={i} className="tag">
                #{tag}
              </span>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default PostDetail;
