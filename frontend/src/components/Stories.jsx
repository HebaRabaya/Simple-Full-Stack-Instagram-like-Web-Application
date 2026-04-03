import "../styles/components/Stories.css";

const Stories = () => {
  const stories = [
    { id: 1, name: "You", isYou: true },
    {
      id: 2,
      name: "ahmad",
      img: "https://randomuser.me/api/portraits/men/32.jpg",
    },
    {
      id: 3,
      name: "sara",
      img: "https://randomuser.me/api/portraits/women/44.jpg",
    },
    {
      id: 4,
      name: "mohammed",
      img: "https://randomuser.me/api/portraits/men/67.jpg",
    },
    {
      id: 5,
      name: "lina",
      img: "https://randomuser.me/api/portraits/women/68.jpg",
    },
  ];

  return (
    <div className="stories-container">
      <div className="stories-list">
        {stories.map((story) => (
          <div key={story.id} className="story-item">
            <div className="story-ring">
              <div className="story-avatar">
                {story.img ? (
                  <img src={story.img} alt={story.name} />
                ) : (
                  <i className="fa-regular fa-user"></i>
                )}
              </div>
            </div>
            <span className="story-username">{story.name}</span>
          </div>
        ))}
      </div>
    </div>
  );
};

export default Stories;
