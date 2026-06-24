/**
 * top5-road-users-chart.js
 * 
 * This script is responsible for rendering a horizontal grouped bar chart that displays 
 * the top 5 road users involved in traffic hospitalisations, categorized by sex, 
 * based on selected dashboard filters. It uses the D3.js library for data manipulation 
 * and DOM rendering.
 */

// Wait for the DOM content to fully load before executing scripts
document.addEventListener("DOMContentLoaded", function() {
    // Path to the dataset
    const dataPath = "assets/data/2019_Hospitalization_data.csv";
    
    // Select the container element where the chart will be drawn
    const panel = d3.select("#panel-top5-road-users");

    /**
     * Retrieves the currently selected filters from the main dashboard context.
     * Fallbacks to default values (Male/All/All) if the global filter function is not available.
     * @returns {Object} An object containing 'sex', 'ageGroup', and 'roadUser' filters.
     */
    function getSelectedFiltersOrDefault() {
        return typeof getSelectedFilters === 'function' ? getSelectedFilters() : { sex: 'Male', ageGroup: 'All', roadUser: 'All' };
    }

    /**
     * Determines the fill color for the bars based on gender.
     * Uses a specific color palette for visual distinction.
     * @param {string} sex - The gender ('Male' or 'Female').
     * @returns {string} Hex color code.
     */
    function getColorForSex(sex) {
        return sex === 'Female' ? '#E69F00' : '#2B8CBE';
    }

    /**
     * Clears the current chart by removing all child elements from the panel.
     * This ensures the chart is freshly drawn upon every filter update to prevent overlaps.
     */
    function clearTop5() {
        panel.selectAll('*').remove();
    }

    /**
     * Core function to process data and draw the horizontal grouped bar chart.
     * @param {Array} data - The raw dataset parsed from CSV.
     * @param {Object} selected - The active filter criteria.
     */
    function drawTop5(data, selected) {
        // Clear previous chart drawing before generating a new one
        clearTop5();
        
        const selectedSex = selected.sex;

        // 1. Data Filtering: Filter rows by "Traffic" cause and match active dashboard filters.
        const filteredData = data.filter(d =>
            d["Cause of injury"] === "Traffic" &&
            (selectedSex === 'All' || d.Sex === selectedSex) &&
            (selected.ageGroup === 'All' || d["Age group"] === selected.ageGroup) &&
            (selected.roadUser === 'All' || d["Road user"] === selected.roadUser)
        );

        // 2. Data Aggregation: Calculate total hospitalisations per road user group
        const overallAgg = d3.rollup(filteredData,
            v => d3.sum(v, d => +d.Hospitalisations), // Sum numeric hospitalisation values
            d => d["Road user"]                       // Group by road user
        );
        
        // 3. Top 5 Selection: Sort aggregated data descendingly and extract the top 5 road user categories
        const topRoadUsers = Array.from(overallAgg, ([roadUser, value]) => ({ roadUser, value }))
            .sort((a, b) => b.value - a.value)
            .slice(0, 5)
            .map(d => d.roadUser);

        // Define which sex categories (subgroups) to plot based on the active filter
        const subgroups = selectedSex === 'All' ? ['Male', 'Female'] : [selectedSex];

        // 4. Data Structuring: Format data for the D3 grouped bar chart layout
        const roadUsersData = topRoadUsers.map(roadUser => {
            // Get all records matching the current top road user
            const groupData = filteredData.filter(d => d["Road user"] === roadUser);
            const obj = { roadUser };
            
            // For each sex subgroup, sum up hospitalisations and attach it to the data object
            subgroups.forEach(sex => {
                obj[sex] = d3.sum(groupData.filter(d => d.Sex === sex), d => +d.Hospitalisations);
            });
            return obj;
        });

        // 5. Chart Setup: Define dimensions and margins
        const margin = { top: 50, right: 20, bottom: 60, left: 180 };
        const width = 800 - margin.left - margin.right;
        const height = 450 - margin.top - margin.bottom;

        // Append the main SVG element with viewBox to make it responsive
        const svg = panel
            .append("svg")
            .attr("viewBox", `0 0 ${width + margin.left + margin.right} ${height + margin.top + margin.bottom}`)
            .attr("preserveAspectRatio", "xMidYMid meet")
            .style("width", "100%")
            .style("height", "auto")
            // Accessibility attributes for screen readers
            .attr("role", "img")
            .attr("aria-label", `Top 5 road users for ${selectedSex} traffic hospitalisations in 2019`)
            .append("g")
            .attr("transform", `translate(${margin.left},${margin.top})`); // Offset main group by top/left margins

        // 6. Scale Configuration
        // Y-axis scale (Categorical: Road Users)
        const y = d3.scaleBand()
            .domain(topRoadUsers)
            .range([0, height])
            .padding(0.2); // Spacing between different road user groups

        // Subgroup Y-axis scale (Categorical: Sex - used for grouped bars within a road user category)
        const ySubgroup = d3.scaleBand()
            .domain(subgroups)
            .range([0, y.bandwidth()])
            .padding(0.05);

        // Calculate maximum data value for X-axis domain to scale the bars correctly
        const xMax = d3.max(roadUsersData, d => d3.max(subgroups, key => d[key])) || 0;
        
        // X-axis scale (Linear: Number of Hospitalisations)
        const x = d3.scaleLinear()
            .domain([0, xMax])
            .nice() // Rounds the domain boundaries to nice, readable round values
            .range([0, width]);

        // 7. Axis Rendering
        // Add left Y-axis (Road user categories)
        svg.append("g")
            .call(d3.axisLeft(y));

        // Add bottom X-axis (Hospitalisation counts)
        svg.append("g")
            .attr("transform", `translate(0,${height})`)
            .call(d3.axisBottom(x));

        // 8. Add Labels and Titles
        // X-axis label
        svg.append("text")
            .attr("text-anchor", "middle")
            .attr("x", width / 2)
            .attr("y", height + margin.bottom - 15)
            .text("Hospitalisations")
            .style("font-family", "sans-serif")
            .style("font-size", "14px");

        // Chart main title
        svg.append("text")
            .attr("x", width / 2)
            .attr("y", -20)
            .attr("text-anchor", "middle")
            .style("font-size", "18px")
            .style("font-weight", "bold")
            .style("font-family", "sans-serif")
            .text(`Top 5 Highest Admission Group by Road User (${selectedSex})`);

        // 9. Render Bars
        // Create bar groups for each road user category
        svg.append("g")
            .selectAll("g")
            .data(roadUsersData)
            .join("g")
            .attr("transform", d => `translate(0,${y(d.roadUser)})`) // Position group on Y-axis
            // Create individual bars per sex inside the road user group
            .selectAll("rect")
            .data(d => subgroups.map(key => ({key, value: d[key], roadUser: d.roadUser})))
            .join("rect")
            .attr("y", d => ySubgroup(d.key))        // Position bar within subgroup
            .attr("x", 0)                            // Start from 0 on X-axis
            .attr("height", ySubgroup.bandwidth())   // Thickness of the bar
            .attr("width", d => x(d.value))          // Length of the bar based on data value
            .attr("fill", d => getColorForSex(d.key))// Fill color based on gender
            // Interactivity: Tooltip and hover effects
            .on("mouseover", function(event, d) {
                // Highlight current bar on hover
                d3.select(this).attr("opacity", 0.7);
                
                // Show and populate tooltip
                const currentTooltip = d3.select(".tooltip");
                currentTooltip.transition().duration(200).style("opacity", .9);
                currentTooltip.html(`Road User: ${d.roadUser}<br/>Gender: ${d.key}<br/>Cases: ${d.value}`)
                    .style("left", (event.pageX + 10) + "px")
                    .style("top", (event.pageY - 28) + "px");
            })
            .on("mousemove", function(event) {
                // Update tooltip position as mouse moves
                d3.select(".tooltip").style("left", (event.pageX + 10) + "px")
                       .style("top", (event.pageY - 28) + "px");
            })
            .on("mouseout", function(event, d) {
                // Revert visual changes on hover out
                d3.select(this).attr("opacity", 1);
                d3.select(".tooltip").transition().duration(500).style("opacity", 0);
            });

        // 10. Render Legend (Only needed if "All" is selected and both sexes are shown)
        if (selectedSex === 'All') {
            const legend = svg.append("g")
                .attr("transform", `translate(${width - 80}, ${height - 50})`);
                
            subgroups.forEach((sex, i) => {
                const legendRow = legend.append("g")
                    .attr("transform", `translate(0, ${i * 20})`); // Space out legend items vertically
                    
                // Legend color box
                legendRow.append("rect")
                    .attr("width", 10)
                    .attr("height", 10)
                    .attr("fill", getColorForSex(sex));
                    
                // Legend text label
                legendRow.append("text")
                    .attr("x", 20)
                    .attr("y", 10)
                    .attr("text-anchor", "start")
                    .style("font-family", "sans-serif")
                    .style("font-size", "12px")
                    .text(sex);
            });
        }

        // 11. Edge Case Handling: Show message if no data exists for current selection
        if (roadUsersData.every(d => subgroups.every(key => d[key] === 0))) {
            svg.append("text")
                .attr("x", width / 2)
                .attr("y", height / 2)
                .attr("text-anchor", "middle")
                .style("font-family", "sans-serif")
                .style("font-size", "14px")
                .style("fill", "#7f8c8d")
                .text(`No ${selectedSex} traffic road-user data available.`);
        }
    }

    // 12. Data Loading & Initialization
    // Load CSV data, initialize chart, and register event listener for cross-filtering
    d3.csv(dataPath).then(function(data) {
        // Perform initial draw with default or preset filters
        const selected = getSelectedFiltersOrDefault();
        drawTop5(data, selected);

        // Listen for filter changes dispatched from the main dashboard
        document.addEventListener('dashboard-filter-changed', function(event) {
            drawTop5(data, event.detail); // Redraw chart with new active filters
        });
    }).catch(function(error) {
        console.error("Error loading or processing data:", error);
    });
});
