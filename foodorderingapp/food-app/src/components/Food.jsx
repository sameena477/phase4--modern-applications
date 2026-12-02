import './Food.css';

  function Food() {
  const foodItems = [
    {
      id: 1,
      name: 'Pizza',
      description: 'Delicious cheese pizza',
      price: 250,
      image: 'https://images.unsplash.com/photo-1513104890138-7c749659a591?w=500',
    },
    {
      id: 2,
      name: 'Burger',
      description: 'Fresh and juicy burger',
      price: 150,
      image: 'https://images.unsplash.com/photo-1568901346375-23c9450c58cd?w=500',
    },
    {
      id: 3,
      name: 'Pasta',
      description: 'Creamy white sauce pasta',
      price: 200,
      image: 'https://images.unsplash.com/photo-1473093295043-cdd812d0e601?w=500',
    },
    {
      id: 4,
      name: 'Biryani',
      description: 'Spicy and flavourful biryani',
      price: 280,
      image: 'https://images.unsplash.com/photo-1563379091339-03246963d96c?w=500',
    },
  ];

  return (
    <div className="food-page">
      <h1>Our Food Menu</h1>

      <div className="food-grid">
        {foodItems.map((food) => (
          <div className="food-card" key={food.id}>
            <img src={food.image} alt={food.name} />
            <h2>{food.name}</h2>
            <p>{food.description}</p>
            <h3>₹{food.price}</h3>
          </div>
        ))}
      </div>
    </div>
  );
}

export default Food;