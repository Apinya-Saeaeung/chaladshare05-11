import React, { useEffect, useMemo, useState } from "react";
import axios from "axios";
import Sidebar from "./Sidebar";
import PostCard from "../component/Postcard";
import "../component/Profile.css";

const API_BASE = "http://localhost:8080";

const Profile = () => {
  const [activeTab, setActiveTab] = useState("posts");
  const [profile, setProfile] = useState({
    name: "Apinya Saeaeung",
    bio: "ฮั่นแน่ตัวฉันเอง... ✏️",
    avatar: "/img/author2.jpg",
    posts: 6,
    followers: 952,
    following: 3,
  });
  // เพิ่มฟังก์ชันไว้ใต้ useState ตรงนี้เลย
  const handleEditProfile = () => {
    const newBio = prompt("กรอกข้อความแนะนำตัวใหม่:", profile.bio);
    if (newBio !== null && newBio.trim() !== "") {
      setProfile({ ...profile, bio: newBio });
    }
  };

  const [posts, setPosts] = useState([]);
  const [savedPosts, setSavedPosts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [err, setErr] = useState("");

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [myRes, savedRes] = await Promise.all([
          axios.get(`${API_BASE}/api/v1/posts`),
          axios.get(`${API_BASE}/api/v1/posts`),
        ]);

        const format = (list) =>
          Array.isArray(list)
            ? list.map((p) => ({
              id: p.post_id,
              img: p.file_url || "/img/pdf-placeholder.jpg",
              likes: p.like_count ?? 0,
              title: p.post_title,
              tags: Array.isArray(p.tags)
                ? p.tags.map((t) => (t.startsWith("#") ? t : `#${t}`)).join(" ")
                : "",
              authorName: p.author_name || "ไม่ระบุ",
              authorImg: p.author_img || "/img/author2.jpg",
            }))
            : [];

        setPosts(format(myRes.data));
        setSavedPosts(format(savedRes.data));
      } catch (e) {
        setErr(e?.response?.data?.error || e.message);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  const showing = useMemo(
    () => (activeTab === "posts" ? posts : savedPosts),
    [activeTab, posts, savedPosts]
  );

  return (
    <div className="profile-page">
      <div className="profile-container">
        <Sidebar />

        <main className="profile-content">
          <div className="profile-shell">
            {/* Header */}
            <section className="profile-header">
              <img
                src={profile.avatar}
                alt={profile.name}
                className="profile-avatar"
              />
              <div className="profile-info">
                <div className="profile-toprow">
                  <h2 className="profile-name">{profile.name}</h2>
                  <button className="profile-btn-edit" onClick={handleEditProfile}>
                    แก้ไขโปรไฟล์
                  </button>                </div>
                <p className="profile-bio">{profile.bio}</p>
                <div className="profile-stats">
                  <span>{profile.posts} โพสต์</span>
                  <span>{profile.followers} ผู้ติดตาม</span>
                  <span>{profile.following} กำลังติดตาม</span>
                </div>
              </div>
            </section>

            {/* Tabs */}
            <div className="profile-tabs">
              <div className="profile-tabs-track">
                <button
                  className={`profile-tab ${activeTab === "posts" ? "active" : ""
                    }`}
                  onClick={() => setActiveTab("posts")}
                >
                  โพสต์
                </button>
                <button
                  className={`profile-tab ${activeTab === "saved" ? "active" : ""
                    }`}
                  onClick={() => setActiveTab("saved")}
                >
                  รายการที่บันทึกไว้
                </button>
                <div
                  className={`profile-tab-underline ${activeTab === "saved" ? "saved" : ""
                    }`}
                />
              </div>
            </div>

            {/* Posts */}
            <section className="profile-body">
              {loading ? (
                <p className="profile-msg">กำลังโหลด...</p>
              ) : err ? (
                <p className="profile-msg error">เกิดข้อผิดพลาด: {err}</p>
              ) : showing.length === 0 ? (
                <p className="profile-msg muted">ไม่มีโพสต์ที่จะแสดง</p>
              ) : (
                <div className="card-list">
                  {showing.map((post) => (
                    <PostCard key={post.id} post={post} />
                  ))}
                </div>
              )}
            </section>
          </div>
        </main>
      </div>
    </div>
  );
};

export default Profile;
